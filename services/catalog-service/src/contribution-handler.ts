import { z } from "zod"            // library already used in your services to validate data
import type { Pool } from "pg"     // type of the database connection pool (type only, nothing imported at runtime)

// The only categories your places table accepts
const CATEGORIES = ["Monuments", "Museums", "Neighborhoods", "Activities", "Food"]

// Describes the exact shape an incoming event must have. Anything else is rejected.
export const contributionApprovedSchema = z.object({
  eventId: z.string().min(1),                        // non-empty text
  type: z.literal("contribution.approved"),          // must be exactly this text
  occurredAt: z.string().optional(),                 // optional: not needed to create the place
  data: z.object({
    contributionId: z.string().min(1),
    kind: z.enum(["new", "edit"]),                   // only these two values allowed
    placeId: z.string().optional(),                  // only present for edits
    name: z.string().min(2),                         // at least 2 characters
    city: z.string().min(1),
    category: z.string().min(1),
    descriptions: z.object({ fr: z.string(), en: z.string(), ar: z.string() }),
    lat: z.number(),                                 // must be a number
    lng: z.number(),
  }),
})

// TypeScript type automatically derived from the schema above
export type ContributionApproved = z.infer<typeof contributionApprovedSchema>

// Converts the event into the fields of a place
function toPlace(event: ContributionApproved) {
  const d = event.data                               // shortcut to the data part
  return {
    id: `place-from-${d.contributionId}`,            // id built from the contribution: same contribution always gives the same id (this prevents duplicates)
    city: d.city,
    category: CATEGORIES.includes(d.category) ? d.category : "Activities",   // unknown category -> use "Activities"
    name: { fr: d.name, en: d.name, ar: d.name },    // a contribution has one name; use it for all three languages
    description: {
      fr: d.descriptions.fr,
      en: d.descriptions.en || d.descriptions.fr,    // if English is empty, use French
      ar: d.descriptions.ar || d.descriptions.fr,    // if Arabic is empty, use French
    },
    lat: d.lat,
    lng: d.lng,
  }
}

// The possible outcomes, used in the logs
export type HandlerResult = "created" | "duplicate" | "ignored" | "unknown-city"

// Handles one event: creates the place in the catalog database
export async function handleContributionApproved(
  event: ContributionApproved,                       // the validated event
  db: Pick<Pool, "query">,                           // database access (only the "query" function is needed)
): Promise<HandlerResult> {
  if (event.data.kind !== "new") return "ignored"    // edits of existing places are not handled yet

  const p = toPlace(event)                           // build the place fields
  const images = [`/images/cities/${p.city}.webp`, `/images/cities/${p.city}.webp`]   // no photo uploaded, so use the city photo twice
  try {
    const res = await db.query(
      // Insert the place. status 'published' = visible on the site immediately.
      // ON CONFLICT DO NOTHING: if a place with this id exists, silently skip (no duplicate)
      `INSERT INTO places (id, city, category, name, description, lat, lng, price, duration, hours, images, image_alts, popularity, status)
       VALUES ($1,$2,$3,$4,$5,$6,$7,0,60,'09:00–18:00',$8,$9,60,'published')
       ON CONFLICT (id) DO NOTHING`,
      // Values for $1 ... $9, in order (JSON.stringify because these columns store JSON)
      [p.id, p.city, p.category, JSON.stringify(p.name), JSON.stringify(p.description), p.lat, p.lng, JSON.stringify(images), JSON.stringify([p.name, p.name])],
    )
    return res.rowCount === 1 ? "created" : "duplicate"   // 1 row inserted = new place; 0 = it already existed
  } catch (err: any) {
    if (err?.code === "23503") return "unknown-city"      // database error 23503 = the city id does not exist in the cities table
    throw err                                             // any other error: pass it up so Kafka retries the event
  }
}