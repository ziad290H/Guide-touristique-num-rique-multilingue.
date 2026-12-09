import os from "node:os"
import { getServiceUrl, type ServiceKey } from "@/lib/service-proxy"

async function checkService(key: ServiceKey) {
  const baseUrl = getServiceUrl(key)
  if (!baseUrl) {
    return { status: "unconfigured", mode: "local-fallback" }
  }
  try {
    const res = await fetch(`${baseUrl}/health`, {
      cache: "no-store",
      signal: AbortSignal.timeout(2500),
    })
    const data = await res.json().catch(() => null)
    return { status: res.ok ? "up" : "degraded", httpStatus: res.status, details: data }
  } catch (error) {
    return { status: "down", error: error instanceof Error ? error.message : "unreachable" }
  }
}

export async function GET() {
  const [catalog, auth, community] = await Promise.all([
    checkService("catalog"),
    checkService("auth"),
    checkService("community"),
  ])
  const allUp = [catalog, auth, community].every((s) => s.status === "up")
  return Response.json({
    ok: true,
    gatewayPod: os.hostname(),
    mode: allUp ? "microservices" : "hybrid-or-fallback",
    services: {
      catalog,
      auth,
      community,
    },
    timestamp: new Date().toISOString(),
  })
}
