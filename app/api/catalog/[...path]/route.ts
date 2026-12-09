import type { NextRequest } from "next/server"
import { cities, getPlaces, getPlace } from "@/lib/api"
import { proxyToService } from "@/lib/service-proxy"

async function handle(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const proxied = await proxyToService("catalog", request, path)
  if (proxied) return proxied

  if (request.method === "GET") {
    const [resource, id] = path
    if (resource === "health") return Response.json({ ok: true, service: "catalog-fallback", cities: cities.length })
    if (resource === "cities" && !id) return Response.json({ cities, servedBy: "next-fallback" })
    if (resource === "cities" && id) {
      const city = cities.find((c) => c.id === id)
      return city ? Response.json({ city, servedBy: "next-fallback" }) : Response.json({ error: "Not found" }, { status: 404 })
    }
    if (resource === "places" && !id) {
      const sp = request.nextUrl.searchParams
      const filtered = await getPlaces({
        city: sp.get("city") || undefined,
        category: sp.get("category") || undefined,
        query: sp.get("q") || undefined,
        budget: sp.get("budget") ? Number(sp.get("budget")) : undefined,
      })
      return Response.json({ places: filtered, total: filtered.length, servedBy: "next-fallback" })
    }
    if (resource === "places" && id) {
      const place = await getPlace(id)
      return place ? Response.json({ place, servedBy: "next-fallback" }) : Response.json({ error: "Not found" }, { status: 404 })
    }
  }

  return Response.json({ fallback: true, error: "Catalog microservice unavailable" }, { status: 503 })
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const DELETE = handle
