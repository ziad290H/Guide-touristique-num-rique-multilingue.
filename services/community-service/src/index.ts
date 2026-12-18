import Fastify from "fastify"
import cors from "@fastify/cors"
import crypto from "node:crypto"
import os from "node:os"
import { Pool } from "pg"
import { z } from "zod"
// bring in our 3 Kafka helpers (".js" is required by the project's module settings)
import { startProducer, publish, TOPIC_CONTRIBUTION_APPROVED } from "./kafka.js" 
  
const HOSTNAME = os.hostname()
const PORT = Number(process.env.PORT || 4003)
const DATABASE_URL = process.env.DATABASE_URL || "postgres://maroc:marocpass@postgres:5432/maroc_community"
const JWT_SECRET = process.env.JWT_SECRET || "maroc-guide-dev-jwt-secret"

const pool = new Pool({ connectionString: DATABASE_URL })

function extractOwnerKey(headers: Record<string, unknown>): string {
  const auth = typeof headers.authorization === "string" ? headers.authorization : ""
  if (auth.startsWith("Bearer ")) {
    const parts = auth.slice(7).trim().split(".")
    if (parts.length === 3) {
      const [h, b, s] = parts
      const expected = crypto.createHmac("sha256", JWT_SECRET).update(`${h}.${b}`).digest("base64url")
      if (s.length === expected.length && crypto.timingSafeEqual(Buffer.from(s), Buffer.from(expected))) {
        const claims = JSON.parse(Buffer.from(b, "base64url").toString("utf8"))
        if (claims?.sub) return String(claims.sub)
      }
    }
  }
  const clientHeader = typeof headers["x-client-id"] === "string" ? headers["x-client-id"].trim() : ""
  return clientHeader || "default-visitor"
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
    CREATE TABLE IF NOT EXISTS favorites (
      owner_key TEXT PRIMARY KEY,
      place_ids JSONB NOT NULL DEFAULT '[]'::jsonb,
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS itineraries (
      id TEXT PRIMARY KEY,
      owner_key TEXT NOT NULL,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      days INTEGER NOT NULL DEFAULT 1,
      hours INTEGER NOT NULL DEFAULT 5,
      budget INTEGER NOT NULL DEFAULT 300,
      ids JSONB NOT NULL DEFAULT '[]'::jsonb,
      saved_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS contributions (
      id TEXT PRIMARY KEY,
      kind TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'pending',
      place_id TEXT,
      name TEXT NOT NULL,
      city TEXT NOT NULL,
      category TEXT NOT NULL,
      descriptions JSONB NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL,
      comment TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );

    CREATE TABLE IF NOT EXISTS feedback (
      id TEXT PRIMARY KEY,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  const { rows } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM contributions")
  if (Number(rows[0]?.count || 0) === 0) {
    const samples = [
      ["sample-pending", "new", "pending", null, "Jardin secret de la médina", "marrakech", "Activities", { fr: "Un jardin paisible proposé par la communauté.", en: "A quiet garden suggested by the community.", ar: "حديقة هادئة اقترحها المجتمع." }, 31.6295, -7.9811, null, "2026-10-01T09:00:00.000Z"],
      ["sample-approved", "edit", "approved", "place-1", "Jardin Majorelle — horaires", "marrakech", "Activities", { fr: "Précision proposée sur les horaires d’ouverture.", en: "Suggested update to opening hours.", ar: "تحديث مقترح لساعات العمل." }, 31.641, -8.003, null, "2026-09-28T09:00:00.000Z"],
      ["sample-rejected", "new", "rejected", null, "Point de vue du Rif", "chefchaouen", "Activities", { fr: "Point de vue à vérifier avant publication.", en: "A viewpoint that needs verification.", ar: "نقطة مشاهدة تحتاج إلى التحقق." }, 35.1688, -5.2636, "Merci d’ajouter une source vérifiable pour cet emplacement.", "2026-09-22T09:00:00.000Z"],
    ] as const
    for (const [id, kind, status, placeId, name, city, cat, desc, lat, lng, comment, at] of samples) {
      await pool.query(
        `INSERT INTO contributions (id, kind, status, place_id, name, city, category, descriptions, lat, lng, comment, created_at)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) ON CONFLICT (id) DO NOTHING`,
        [id, kind, status, placeId, name, city, cat, JSON.stringify(desc), lat, lng, comment, at],
      )
    }
  }
}

const favoritesSchema = z.object({ placeIds: z.array(z.string().min(1)).max(200) })
const itinerarySchema = z.object({
  id: z.string().optional(),
  name: z.string().trim().min(1).max(160),
  city: z.string().min(1),
  days: z.number().int().min(1).max(30),
  hours: z.number().int().min(1).max(24),
  budget: z.number().int().min(0),
  ids: z.array(z.string()).max(100),
})
const contributionSchema = z.object({
  id: z.string().optional(),
  kind: z.enum(["new", "edit"]),
  placeId: z.string().optional(),
  name: z.string().trim().min(2).max(120),
  city: z.string().min(1),
  category: z.string().min(1),
  descriptions: z.object({ fr: z.string().min(2), en: z.string().default(""), ar: z.string().default("") }),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
})
const moderationSchema = z.object({ status: z.enum(["pending", "approved", "rejected", "changes-requested"]), comment: z.string().max(1000).optional() })
const feedbackSchema = z.object({ email: z.string().email(), message: z.string().trim().min(4).max(500) })

const mapContribution = (r: any) => ({
  id: r.id,
  kind: r.kind,
  status: r.status,
  placeId: r.place_id || undefined,
  name: r.name,
  city: r.city,
  category: r.category,
  descriptions: r.descriptions,
  lat: r.lat,
  lng: r.lng,
  comment: r.comment || undefined,
  createdAt: new Date(r.created_at).toISOString(),
})

const mapItinerary = (r: any) => ({
  id: r.id,
  name: r.name,
  city: r.city,
  days: r.days,
  hours: r.hours,
  budget: r.budget,
  ids: r.ids,
  savedAt: new Date(r.saved_at).toISOString(),
})

const app = Fastify({ logger: true })
await app.register(cors, { origin: true })

app.addHook("onSend", async (_req, reply, payload) => {
  reply.header("X-Served-By", HOSTNAME)
  reply.header("X-Service-Name", "community-service")
  return payload
})

app.get("/health", async () => {
  const c = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM contributions")
  const it = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM itineraries")
  const fb = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM feedback")
  return {
    ok: true,
    service: "community-service",
    pod: HOSTNAME,
    contributions: Number(c.rows[0]?.count || 0),
    itineraries: Number(it.rows[0]?.count || 0),
    feedback: Number(fb.rows[0]?.count || 0),
    timestamp: new Date().toISOString(),
  }
})

app.get("/favorites", async (req) => {
  const owner = extractOwnerKey(req.headers)
  const { rows } = await pool.query("SELECT place_ids FROM favorites WHERE owner_key = $1", [owner])
  return { placeIds: (rows[0]?.place_ids as string[]) || [], owner, servedBy: HOSTNAME }
})

app.put("/favorites", async (req, reply) => {
  const parsed = favoritesSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const owner = extractOwnerKey(req.headers)
  await pool.query(
    `INSERT INTO favorites (owner_key, place_ids, updated_at) VALUES ($1, $2, NOW())
     ON CONFLICT (owner_key) DO UPDATE SET place_ids = EXCLUDED.place_ids, updated_at = NOW()`,
    [owner, JSON.stringify(parsed.data.placeIds)],
  )
  return { placeIds: parsed.data.placeIds, owner, servedBy: HOSTNAME }
})

app.get("/itineraries", async (req) => {
  const owner = extractOwnerKey(req.headers)
  const { rows } = await pool.query("SELECT * FROM itineraries WHERE owner_key = $1 ORDER BY saved_at DESC", [owner])
  return { itineraries: rows.map(mapItinerary), servedBy: HOSTNAME }
})

app.post("/itineraries", async (req, reply) => {
  const parsed = itinerarySchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const owner = extractOwnerKey(req.headers)
  const d = parsed.data
  const id = d.id || `trip-${Date.now()}`
  const { rows } = await pool.query(
    `INSERT INTO itineraries (id, owner_key, name, city, days, hours, budget, ids, saved_at)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,NOW())
     ON CONFLICT (id) DO UPDATE SET name = EXCLUDED.name, city = EXCLUDED.city, days = EXCLUDED.days, hours = EXCLUDED.hours, budget = EXCLUDED.budget, ids = EXCLUDED.ids, saved_at = NOW()
     RETURNING *`,
    [id, owner, d.name, d.city, d.days, d.hours, d.budget, JSON.stringify(d.ids)],
  )
  return reply.code(201).send({ itinerary: mapItinerary(rows[0]), servedBy: HOSTNAME })
})

app.patch<{ Params: { id: string } }>("/itineraries/:id", async (req, reply) => {
  const body = z.object({ name: z.string().trim().min(1).max(160) }).safeParse(req.body)
  if (!body.success) return reply.code(400).send({ error: body.error.flatten() })
  const owner = extractOwnerKey(req.headers)
  const { rows } = await pool.query(
    "UPDATE itineraries SET name = $1 WHERE id = $2 AND owner_key = $3 RETURNING *",
    [body.data.name, req.params.id, owner],
  )
  if (!rows[0]) return reply.code(404).send({ error: "Itinerary not found" })
  return { itinerary: mapItinerary(rows[0]), servedBy: HOSTNAME }
})

app.delete<{ Params: { id: string } }>("/itineraries/:id", async (req, reply) => {
  const owner = extractOwnerKey(req.headers)
  const res = await pool.query("DELETE FROM itineraries WHERE id = $1 AND owner_key = $2", [req.params.id, owner])
  if (!res.rowCount) return reply.code(404).send({ error: "Itinerary not found" })
  return { deleted: req.params.id, servedBy: HOSTNAME }
})

app.get("/contributions", async () => {
  const { rows } = await pool.query("SELECT * FROM contributions ORDER BY created_at DESC")
  return { contributions: rows.map(mapContribution), servedBy: HOSTNAME }
})

app.post("/contributions", async (req, reply) => {
  const parsed = contributionSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const d = parsed.data
  const id = d.id || `submission-${Date.now()}`
  const { rows } = await pool.query(
    `INSERT INTO contributions (id, kind, status, place_id, name, city, category, descriptions, lat, lng, created_at)
     VALUES ($1,$2,'pending',$3,$4,$5,$6,$7,$8,$9,NOW()) RETURNING *`,
    [id, d.kind, d.placeId || null, d.name, d.city, d.category, JSON.stringify(d.descriptions), d.lat, d.lng],
  )
  return reply.code(201).send({ contribution: mapContribution(rows[0]), servedBy: HOSTNAME })
})

app.patch<{ Params: { id: string } }>("/contributions/:id", async (req, reply) => {
  const parsed = moderationSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const { rows } = await pool.query(
    "UPDATE contributions SET status = $1, comment = $2 WHERE id = $3 RETURNING *",
    [parsed.data.status, parsed.data.comment ?? null, req.params.id],
  )
  if (!rows[0]) return reply.code(404).send({ error: "Contribution not found" })
    // Only when the admin approved (not rejected or "changes requested")
    if (parsed.data.status === "approved") {
      const c = mapContribution(rows[0])            // convert the database row into a clean object
      try {
        await publish(TOPIC_CONTRIBUTION_APPROVED, c.id, {   // send to the topic, using the contribution id as key
          eventId: crypto.randomUUID(),             // new unique id for this event
          type: "contribution.approved",            // event type, as in the contract
          occurredAt: new Date().toISOString(),     // current time in standard text format
          data: {                                   // the information catalog needs
            contributionId: c.id,
            kind: c.kind,
            placeId: c.placeId,
            name: c.name,
            city: c.city,
            category: c.category,
            descriptions: c.descriptions,
            lat: c.lat,
            lng: c.lng,
          },
        })
      } catch (err) {
        // If Kafka is unreachable, do not break the approval: the database is already updated. Just log the problem.
        app.log.error({ err }, "failed to publish contribution.approved")
      }
    }
  return { contribution: mapContribution(rows[0]), servedBy: HOSTNAME }
})

app.get("/feedback", async () => {
  const { rows } = await pool.query("SELECT id, email, message, created_at FROM feedback ORDER BY created_at DESC LIMIT 50")
  return { feedback: rows, servedBy: HOSTNAME }
})

app.post("/feedback", async (req, reply) => {
  const parsed = feedbackSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const id = `feedback-${Date.now()}`
  const { rows } = await pool.query(
    "INSERT INTO feedback (id, email, message, created_at) VALUES ($1,$2,$3,NOW()) RETURNING id, email, message, created_at",
    [id, parsed.data.email, parsed.data.message],
  )
  return reply.code(201).send({ entry: rows[0], servedBy: HOSTNAME })
})

await waitForDbAndSeed()
await startProducer()      // new: connect to Kafka before accepting requests
await app.listen({ port: PORT, host: "0.0.0.0" })
