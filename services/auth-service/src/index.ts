import Fastify from "fastify"
import cors from "@fastify/cors"
import crypto from "node:crypto"
import os from "node:os"
import { Pool } from "pg"
import { z } from "zod"

const HOSTNAME = os.hostname()
const PORT = Number(process.env.PORT || 4002)
const DATABASE_URL = process.env.DATABASE_URL || "postgres://maroc:marocpass@postgres:5432/maroc_auth"
const JWT_SECRET = process.env.JWT_SECRET || "maroc-guide-dev-jwt-secret"

const pool = new Pool({ connectionString: DATABASE_URL })

function hashPassword(password: string, salt = crypto.randomBytes(16).toString("hex")): string {
  const derived = crypto.scryptSync(password, salt, 64).toString("hex")
  return `${salt}:${derived}`
}

function verifyPassword(password: string, stored: string): boolean {
  const [salt, hash] = stored.split(":")
  if (!salt || !hash) return false
  const derived = crypto.scryptSync(password, salt, 64)
  return crypto.timingSafeEqual(Buffer.from(hash, "hex"), derived)
}

function b64url(input: Buffer | string): string {
  return Buffer.from(input).toString("base64url")
}

function signToken(payload: Record<string, unknown>, ttlSeconds = 60 * 60 * 24 * 7): string {
  const header = b64url(JSON.stringify({ alg: "HS256", typ: "JWT" }))
  const exp = Math.floor(Date.now() / 1000) + ttlSeconds
  const body = b64url(JSON.stringify({ ...payload, exp }))
  const sig = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url")
  return `${header}.${body}.${sig}`
}

function verifyToken(authHeader?: string): { sub: string; email: string; name: string; role: string } | null {
  if (!authHeader?.startsWith("Bearer ")) return null
  const token = authHeader.slice(7).trim()
  const parts = token.split(".")
  if (parts.length !== 3) return null
  const [header, body, sig] = parts
  const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${header}.${body}`).digest("base64url")
  if (!crypto.timingSafeEqual(Buffer.from(sig), Buffer.from(expected))) return null
  const payload = JSON.parse(Buffer.from(body, "base64url").toString("utf8"))
  if (payload.exp && payload.exp < Math.floor(Date.now() / 1000)) return null
  return payload
}

async function waitForDbAndSeed() {
  for (let attempt = 1; attempt <= 20; attempt += 1) {
    try {
      await pool.query("SELECT 1")
      break
    } catch (error) {
      if (attempt === 20) throw error
      await new Promise((r) => setTimeout(r, 1500))
    }
  }

  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      id TEXT PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'visitor',
      status TEXT NOT NULL DEFAULT 'active',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      last_login TIMESTAMPTZ,
      reset_code TEXT,
      reset_expires_at TIMESTAMPTZ
    );
    ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_code TEXT;
    ALTER TABLE users ADD COLUMN IF NOT EXISTS reset_expires_at TIMESTAMPTZ;
  `)

  const { rows } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM users")
  if (Number(rows[0]?.count || 0) === 0) {
    const demoPass = hashPassword("marocguide")
    const seeds = [
      ["user-1", "Amine El Fassi", "amine@example.com", demoPass, "contributor"],
      ["user-2", "Lina Benali", "lina@example.com", demoPass, "visitor"],
      ["user-3", "Youssef Alaoui", "youssef@example.com", demoPass, "administrator"],
    ]
    for (const [id, name, email, pw, role] of seeds) {
      await pool.query(
        `INSERT INTO users (id, name, email, password_hash, role, status) VALUES ($1,$2,$3,$4,$5,'active') ON CONFLICT (email) DO NOTHING`,
        [id, name, email, pw, role],
      )
    }
  }
}

const registerSchema = z.object({
  name: z.string().trim().min(2).max(80),
  email: z.string().trim().email(),
  password: z.string().min(6).max(128),
  rememberMe: z.boolean().optional(),
})

const loginSchema = z.object({
  email: z.string().trim().email().optional(),
  password: z.string().min(6).max(128).optional(),
  demoRole: z.enum(["visitor", "contributor", "administrator"]).optional(),
  rememberMe: z.boolean().optional(),
})

const forgotPasswordSchema = z.object({
  email: z.string().trim().email(),
})

const resetPasswordSchema = z.object({
  email: z.string().trim().email(),
  code: z.string().trim().min(6).max(12),
  newPassword: z.string().min(6).max(128),
})

const changePasswordSchema = z.object({
  currentPassword: z.string().min(6).max(128),
  newPassword: z.string().min(6).max(128),
})

const adminUpdateUserSchema = z.object({
  name: z.string().trim().min(2).max(80).optional(),
  email: z.string().trim().email().optional(),
  role: z.enum(["visitor", "contributor", "administrator"]).optional(),
  status: z.enum(["active", "suspended"]).optional(),
})

const app = Fastify({ logger: true })
await app.register(cors, { origin: true })

app.addHook("onSend", async (_req, reply, payload) => {
  reply.header("X-Served-By", HOSTNAME)
  reply.header("X-Service-Name", "auth-service")
  return payload
})

app.get("/health", async () => {
  const { rows } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM users")
  return { ok: true, service: "auth-service", pod: HOSTNAME, users: Number(rows[0]?.count || 0), timestamp: new Date().toISOString() }
})

app.post("/register", async (req, reply) => {
  const parsed = registerSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const { name, email, password, rememberMe } = parsed.data
  const id = `user-${Date.now()}`
  try {
    const { rows } = await pool.query(
      `INSERT INTO users (id, name, email, password_hash, role, status, last_login)
       VALUES ($1,$2,$3,$4,'contributor','active',NOW()) RETURNING id, name, email, role, status, created_at`,
      [id, name, email.toLowerCase(), hashPassword(password)],
    )
    const user = rows[0]
    const ttl = rememberMe === false ? 60 * 60 * 12 : 60 * 60 * 24 * 7
    const token = signToken({ sub: user.id, email: user.email, name: user.name, role: user.role }, ttl)
    return reply.code(201).send({ user, token, servedBy: HOSTNAME })
  } catch (error: any) {
    if (error?.code === "23505") return reply.code(409).send({ error: "Email already exists" })
    throw error
  }
})

app.post("/login", async (req, reply) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const { email, password, demoRole, rememberMe } = parsed.data

  if (demoRole) {
    const { rows } = await pool.query(
      "SELECT id, name, email, role, status FROM users WHERE role = $1 AND status = 'active' ORDER BY id ASC LIMIT 1",
      [demoRole],
    )
    const user = rows[0]
    if (!user) return reply.code(404).send({ error: "Demo account not found" })
    await pool.query("UPDATE users SET last_login = NOW() WHERE id = $1", [user.id])
    const token = signToken({ sub: user.id, email: user.email, name: user.name, role: user.role })
    return { user, token, servedBy: HOSTNAME }
  }

  if (!email || !password) return reply.code(400).send({ error: "Email and password required" })
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email.toLowerCase()])
  const user = rows[0]
  if (!user || !verifyPassword(password, user.password_hash)) {
    return reply.code(401).send({ error: "Invalid credentials" })
  }
  if (user.status === "suspended") {
    return reply.code(403).send({ error: "Account suspended" })
  }
  await pool.query("UPDATE users SET last_login = NOW() WHERE id = $1", [user.id])

  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }
  const ttl = rememberMe === false ? 60 * 60 * 12 : 60 * 60 * 24 * 7
  const token = signToken({ sub: safeUser.id, email: safeUser.email, name: safeUser.name, role: safeUser.role }, ttl)
  return { user: safeUser, token, servedBy: HOSTNAME }
})

app.post("/forgot-password", async (req, reply) => {
  const parsed = forgotPasswordSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const email = parsed.data.email.toLowerCase()
  const { rows } = await pool.query("SELECT id FROM users WHERE email = $1", [email])
  const user = rows[0]
  if (!user) {
    return { ok: true, expiresInMinutes: 15, servedBy: HOSTNAME }
  }
  const code = String(crypto.randomInt(100000, 999999))
  await pool.query(
    "UPDATE users SET reset_code = $1, reset_expires_at = NOW() + INTERVAL '15 minutes' WHERE id = $2",
    [hashPassword(code), user.id],
  )
  return { ok: true, expiresInMinutes: 15, devResetCode: code, servedBy: HOSTNAME }
})

app.post("/reset-password", async (req, reply) => {
  const parsed = resetPasswordSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const email = parsed.data.email.toLowerCase()
  const { rows } = await pool.query("SELECT * FROM users WHERE email = $1", [email])
  const user = rows[0]
  const validExpiry = user?.reset_expires_at && new Date(user.reset_expires_at).getTime() > Date.now()
  if (!user || !user.reset_code || !validExpiry || !verifyPassword(parsed.data.code, user.reset_code)) {
    return reply.code(400).send({ error: "Invalid or expired reset code" })
  }
  await pool.query(
    "UPDATE users SET password_hash = $1, reset_code = NULL, reset_expires_at = NULL, last_login = NOW() WHERE id = $2",
    [hashPassword(parsed.data.newPassword), user.id],
  )
  const safeUser = { id: user.id, name: user.name, email: user.email, role: user.role, status: user.status }
  const token = signToken({ sub: safeUser.id, email: safeUser.email, name: safeUser.name, role: safeUser.role })
  return { ok: true, user: safeUser, token, servedBy: HOSTNAME }
})

app.post("/change-password", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims) return reply.code(401).send({ error: "Unauthorized" })
  const parsed = changePasswordSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const { rows } = await pool.query("SELECT * FROM users WHERE id = $1", [claims.sub])
  const user = rows[0]
  if (!user || !verifyPassword(parsed.data.currentPassword, user.password_hash)) {
    return reply.code(401).send({ error: "Current password is incorrect" })
  }
  await pool.query("UPDATE users SET password_hash = $1 WHERE id = $2", [hashPassword(parsed.data.newPassword), user.id])
  return { ok: true, servedBy: HOSTNAME }
})

app.get("/me", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims) return reply.code(401).send({ error: "Unauthorized" })
  const { rows } = await pool.query("SELECT id, email, name, role, status FROM users WHERE id = $1", [claims.sub])
  const user = rows[0]
  if (!user || user.status === "suspended") return reply.code(401).send({ error: "Unauthorized" })
  return { user: { id: user.id, email: user.email, name: user.name, role: user.role }, servedBy: HOSTNAME }
})

app.get("/users", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims || claims.role !== "administrator") return reply.code(403).send({ error: "Forbidden" })
  const { rows } = await pool.query("SELECT id, name, email, role, status, created_at, last_login FROM users ORDER BY id ASC")
  return {
    users: rows.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      joinedAt: u.created_at ? new Date(u.created_at).toISOString().slice(0, 10) : "",
      lastLogin: u.last_login ? new Date(u.last_login).toISOString() : "",
    })),
    servedBy: HOSTNAME,
  }
})

app.patch<{ Params: { id: string } }>("/users/:id", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims || claims.role !== "administrator") return reply.code(403).send({ error: "Forbidden" })
  const parsed = adminUpdateUserSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const targetId = req.params.id
  const { rows: existingRows } = await pool.query("SELECT * FROM users WHERE id = $1", [targetId])
  const existing = existingRows[0]
  if (!existing) return reply.code(404).send({ error: "User not found" })

  const nextRole = parsed.data.role ?? existing.role
  const nextStatus = parsed.data.status ?? existing.status
  if (claims.sub === targetId && (nextRole !== "administrator" || nextStatus !== "active")) {
    return reply.code(400).send({ error: "Cannot demote or suspend the current administrator" })
  }
  if (existing.role === "administrator" && existing.status === "active" && (nextRole !== "administrator" || nextStatus !== "active")) {
    const { rows: adminCount } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM users WHERE role = 'administrator' AND status = 'active'")
    if (Number(adminCount[0]?.count || 0) <= 1) {
      return reply.code(400).send({ error: "Cannot remove or demote the last active administrator" })
    }
  }

  try {
    const { rows } = await pool.query(
      `UPDATE users SET name = $1, email = $2, role = $3, status = $4 WHERE id = $5
       RETURNING id, name, email, role, status, created_at, last_login`,
      [parsed.data.name ?? existing.name, (parsed.data.email ?? existing.email).toLowerCase(), nextRole, nextStatus, targetId],
    )
    const u = rows[0]
    return {
      user: {
        id: u.id,
        name: u.name,
        email: u.email,
        role: u.role,
        status: u.status,
        joinedAt: u.created_at ? new Date(u.created_at).toISOString().slice(0, 10) : "",
        lastLogin: u.last_login ? new Date(u.last_login).toISOString() : "",
      },
      servedBy: HOSTNAME,
    }
  } catch (error: any) {
    if (error?.code === "23505") return reply.code(409).send({ error: "Email already exists" })
    throw error
  }
})

app.post<{ Params: { id: string } }>("/users/:id/reset-password", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims || claims.role !== "administrator") return reply.code(403).send({ error: "Forbidden" })
  const { rows } = await pool.query("SELECT id, email FROM users WHERE id = $1", [req.params.id])
  if (!rows[0]) return reply.code(404).send({ error: "User not found" })
  const code = String(crypto.randomInt(100000, 999999))
  await pool.query(
    "UPDATE users SET reset_code = $1, reset_expires_at = NOW() + INTERVAL '15 minutes' WHERE id = $2",
    [hashPassword(code), req.params.id],
  )
  return { ok: true, email: rows[0].email, devResetCode: code, expiresInMinutes: 15, servedBy: HOSTNAME }
})

app.delete<{ Params: { id: string } }>("/users/:id", async (req, reply) => {
  const claims = verifyToken(req.headers.authorization)
  if (!claims || claims.role !== "administrator") return reply.code(403).send({ error: "Forbidden" })
  const targetId = req.params.id
  if (claims.sub === targetId) return reply.code(400).send({ error: "Cannot delete the current administrator" })
  const { rows } = await pool.query("SELECT role, status FROM users WHERE id = $1", [targetId])
  if (!rows[0]) return reply.code(404).send({ error: "User not found" })
  if (rows[0].role === "administrator" && rows[0].status === "active") {
    const { rows: adminCount } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM users WHERE role = 'administrator' AND status = 'active'")
    if (Number(adminCount[0]?.count || 0) <= 1) {
      return reply.code(400).send({ error: "Cannot delete the last active administrator" })
    }
  }
  await pool.query("DELETE FROM users WHERE id = $1", [targetId])
  return { deleted: targetId, servedBy: HOSTNAME }
})

await waitForDbAndSeed()
await app.listen({ port: PORT, host: "0.0.0.0" })
