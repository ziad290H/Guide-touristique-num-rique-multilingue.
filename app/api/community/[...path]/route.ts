import type { NextRequest } from "next/server"
import { proxyToService } from "@/lib/service-proxy"

async function handle(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params
  const proxied = await proxyToService("community", request, path)
  if (proxied) return proxied
  return Response.json({ fallback: true, error: "Community microservice unavailable" }, { status: 503 })
}

export const GET = handle
export const POST = handle
export const PATCH = handle
export const PUT = handle
export const DELETE = handle
