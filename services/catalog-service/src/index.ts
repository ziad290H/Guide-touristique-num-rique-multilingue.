import Fastify from "fastify"
import cors from "@fastify/cors"
import os from "node:os"
import fs from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { Pool } from "pg"
import { z } from "zod"
import { startContributionConsumer } from "./kafka.js" 
const HOSTNAME = os.hostname()
const PORT = Number(process.env.PORT || 4001)
const DATABASE_URL = process.env.DATABASE_URL || "postgres://maroc:marocpass@postgres:5432/maroc_catalog"

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const seedPath = fs.existsSync(path.join(__dirname, "seed.json"))
  ? path.join(__dirname, "seed.json")
  : path.join(__dirname, "../src/seed.json")
const seed = JSON.parse(fs.readFileSync(seedPath, "utf8")) as {
  cities: Array<Record<string, any>>
  places: Array<Record<string, any>>
}

const pool = new Pool({ connectionString: DATABASE_URL })

function normalizeText(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[\u064B-\u065F\u0670\u0640]/g, "")
    .replace(/[إأآٱ]/g, "ا")
    .replace(/ى/g, "ي")
    .toLocaleLowerCase()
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
    CREATE TABLE IF NOT EXISTS cities (
      id TEXT PRIMARY KEY,
      image_key TEXT NOT NULL,
      name TEXT NOT NULL,
      arabic TEXT NOT NULL,
      image TEXT NOT NULL,
      image_alt JSONB NOT NULL,
      region TEXT NOT NULL,
      description TEXT NOT NULL,
      descriptions JSONB NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL
    );

    CREATE TABLE IF NOT EXISTS places (
      id TEXT PRIMARY KEY,
      city TEXT NOT NULL REFERENCES cities(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      name JSONB NOT NULL,
      description JSONB NOT NULL,
      lat DOUBLE PRECISION NOT NULL,
      lng DOUBLE PRECISION NOT NULL,
      price INTEGER NOT NULL DEFAULT 0,
      duration INTEGER NOT NULL DEFAULT 60,
      hours TEXT NOT NULL DEFAULT '09:00–18:00',
      images JSONB NOT NULL,
      image_alts JSONB NOT NULL,
      popularity INTEGER NOT NULL DEFAULT 50,
      status TEXT NOT NULL DEFAULT 'published',
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
  `)

  const { rows } = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM cities")
  if (Number(rows[0]?.count || 0) === 0) {
    for (const c of seed.cities) {
      await pool.query(
        `INSERT INTO cities (id, image_key, name, arabic, image, image_alt, region, description, descriptions, lat, lng)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11) ON CONFLICT (id) DO NOTHING`,
        [c.id, c.imageKey, c.name, c.arabic, c.image, JSON.stringify(c.imageAlt), c.region, c.description, JSON.stringify(c.descriptions), c.lat, c.lng],
      )
    }
    for (const p of seed.places) {
      await pool.query(
        `INSERT INTO places (id, city, category, name, description, lat, lng, price, duration, hours, images, image_alts, popularity, status)
         VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13,'published') ON CONFLICT (id) DO NOTHING`,
        [p.id, p.city, p.category, JSON.stringify(p.name), JSON.stringify(p.description), p.lat, p.lng, p.price, p.duration, p.hours, JSON.stringify(p.images), JSON.stringify(p.imageAlts || []), p.popularity],
      )
    }
  }
}

const mapCity = (r: any) => ({
  id: r.id,
  imageKey: r.image_key,
  name: r.name,
  arabic: r.arabic,
  image: r.image,
  imageAlt: r.image_alt,
  region: r.region,
  description: r.description,
  descriptions: r.descriptions,
  lat: r.lat,
  lng: r.lng,
})

const mapPlace = (r: any) => ({
  id: r.id,
  city: r.city,
  category: r.category,
  name: r.name,
  description: r.description,
  lat: r.lat,
  lng: r.lng,
  price: r.price,
  duration: r.duration,
  hours: r.hours,
  images: r.images,
  imageAlts: r.image_alts,
  popularity: r.popularity,
  status: r.status,
})

const placeInputSchema = z.object({
  city: z.string().min(1),
  category: z.enum(["Monuments", "Museums", "Neighborhoods", "Activities", "Food"]),
  name: z.object({ fr: z.string().min(2), en: z.string().min(2), ar: z.string().min(2) }),
  description: z.object({ fr: z.string().min(5), en: z.string().min(5), ar: z.string().min(5) }),
  lat: z.number().min(-90).max(90),
  lng: z.number().min(-180).max(180),
  price: z.number().int().min(0).default(0),
  duration: z.number().int().min(1).default(60),
  hours: z.string().default("09:00–18:00"),
  status: z.enum(["draft", "pending", "published", "archived"]).optional(),
})

const placePatchSchema = placeInputSchema.partial()

const app = Fastify({ logger: true })
await app.register(cors, { origin: true })

app.addHook("onSend", async (_req, reply, payload) => {
  reply.header("X-Served-By", HOSTNAME)
  reply.header("X-Service-Name", "catalog-service")
  return payload
})

app.get("/health", async () => {
  const c = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM cities")
  const p = await pool.query<{ count: string }>("SELECT COUNT(*)::text AS count FROM places")
  return {
    ok: true,
    service: "catalog-service",
    pod: HOSTNAME,
    cities: Number(c.rows[0]?.count || 0),
    places: Number(p.rows[0]?.count || 0),
    timestamp: new Date().toISOString(),
  }
})

app.get("/cities", async () => {
  const { rows } = await pool.query("SELECT * FROM cities ORDER BY id ASC")
  return { cities: rows.map(mapCity), servedBy: HOSTNAME }
})

app.get<{ Params: { id: string } }>("/cities/:id", async (req, reply) => {
  const { rows } = await pool.query("SELECT * FROM cities WHERE id = $1", [req.params.id])
  if (!rows[0]) return reply.code(404).send({ error: "City not found" })
  return { city: mapCity(rows[0]), servedBy: HOSTNAME }
})

app.get<{ Querystring: { city?: string; category?: string; q?: string; budget?: string; all?: string } }>("/places", async (req) => {
  const { city, category, q, budget, all } = req.query
  const { rows } = await pool.query("SELECT * FROM places ORDER BY popularity DESC, id ASC")
  const { rows: cityRows } = await pool.query("SELECT id, name, arabic FROM cities")
  const cityMap = new Map(cityRows.map((c: any) => [c.id, c]))
  const tokens = normalizeText(q || "").split(/\s+/).filter(Boolean)
  const maxBudget = budget !== undefined && budget !== "" ? Number(budget) : undefined

  const filtered = rows.map(mapPlace).filter((p) => {
    if (all !== "1" && p.status !== "published") return false
    if (city && p.city !== city) return false
    if (category && p.category !== category) return false
    if (maxBudget !== undefined && Number.isFinite(maxBudget) && p.price > maxBudget) return false
    if (!tokens.length) return true
    const c = cityMap.get(p.city)
    const haystack = normalizeText(`${Object.values(p.name).join(" ")} ${Object.values(p.description).join(" ")} ${c?.name || ""} ${c?.arabic || ""} ${p.category}`)
    return tokens.every((t) => haystack.includes(t))
  })
  return { places: filtered, total: filtered.length, servedBy: HOSTNAME }
})

app.get<{ Params: { id: string } }>("/places/:id", async (req, reply) => {
  const { rows } = await pool.query("SELECT * FROM places WHERE id = $1", [req.params.id])
  if (!rows[0]) return reply.code(404).send({ error: "Place not found" })
  return { place: mapPlace(rows[0]), servedBy: HOSTNAME }
})

app.post("/places", async (req, reply) => {
  const parsed = placeInputSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const id = `place-${Date.now()}`
  const d = parsed.data
  const images = [`/images/cities/${d.city}.webp`, `/images/cities/${d.city}.webp`]
  const imageAlts = [d.name, d.name]
  const { rows } = await pool.query(
    `INSERT INTO places (id, city, category, name, description, lat, lng, price, duration, hours, images, image_alts, popularity, status)
     VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,60,$13) RETURNING *`,
    [id, d.city, d.category, JSON.stringify(d.name), JSON.stringify(d.description), d.lat, d.lng, d.price, d.duration, d.hours, JSON.stringify(images), JSON.stringify(imageAlts), d.status || "published"],
  )
  return reply.code(201).send({ place: mapPlace(rows[0]), servedBy: HOSTNAME })
})

app.patch<{ Params: { id: string } }>("/places/:id", async (req, reply) => {
  const parsed = placePatchSchema.safeParse(req.body)
  if (!parsed.success) return reply.code(400).send({ error: parsed.error.flatten() })
  const { rows: existingRows } = await pool.query("SELECT * FROM places WHERE id = $1", [req.params.id])
  const existing = existingRows[0]
  if (!existing) return reply.code(404).send({ error: "Place not found" })
  const d = parsed.data
  const { rows } = await pool.query(
    `UPDATE places SET city = $1, category = $2, name = $3, description = $4, lat = $5, lng = $6, price = $7, duration = $8, hours = $9, status = $10
     WHERE id = $11 RETURNING *`,
    [
      d.city ?? existing.city,
      d.category ?? existing.category,
      JSON.stringify(d.name ?? existing.name),
      JSON.stringify(d.description ?? existing.description),
      d.lat ?? existing.lat,
      d.lng ?? existing.lng,
      d.price ?? existing.price,
      d.duration ?? existing.duration,
      d.hours ?? existing.hours,
      d.status ?? existing.status,
      req.params.id,
    ],
  )
  return { place: mapPlace(rows[0]), servedBy: HOSTNAME }
})

app.delete<{ Params: { id: string } }>("/places/:id", async (req, reply) => {
  const res = await pool.query("DELETE FROM places WHERE id = $1", [req.params.id])
  if (!res.rowCount) return reply.code(404).send({ error: "Place not found" })
  return { deleted: req.params.id, servedBy: HOSTNAME }
})

await waitForDbAndSeed()
await startContributionConsumer(pool)          // new: start listening to Kafka (returns immediately, keeps listening in the background)
await app.listen({ port: PORT, host: "0.0.0.0" }) // existing: start the web server
