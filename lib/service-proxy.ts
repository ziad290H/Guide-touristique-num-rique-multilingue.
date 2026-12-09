import type { NextRequest } from "next/server"

const DEFAULT_URLS = {
  catalog: process.env.CATALOG_SERVICE_URL || "",
  auth: process.env.AUTH_SERVICE_URL || "",
  community: process.env.COMMUNITY_SERVICE_URL || "",
}

export type ServiceKey = keyof typeof DEFAULT_URLS

export function getServiceUrl(service: ServiceKey): string {
  return DEFAULT_URLS[service].replace(/\/$/, "")
}

export async function proxyToService(
  service: ServiceKey,
  request: NextRequest,
  pathSegments: string[],
): Promise<Response | null> {
  const baseUrl = getServiceUrl(service)
  if (!baseUrl) return null

  const path = pathSegments.map(encodeURIComponent).join("/")
  const targetUrl = `${baseUrl}/${path}${request.nextUrl.search}`
  const headers = new Headers()
  const forwardHeaders = ["authorization", "content-type", "x-client-id"]
  for (const key of forwardHeaders) {
    const value = request.headers.get(key)
    if (value) headers.set(key, value)
  }

  try {
    const hasBody = !["GET", "HEAD"].includes(request.method.toUpperCase())
    const body = hasBody ? await request.text() : undefined
    const upstream = await fetch(targetUrl, {
      method: request.method,
      headers,
      body,
      cache: "no-store",
      signal: AbortSignal.timeout(4000),
    })
    const responseHeaders = new Headers({
      "content-type": upstream.headers.get("content-type") || "application/json",
    })
    const servedBy = upstream.headers.get("x-served-by")
    const serviceName = upstream.headers.get("x-service-name")
    if (servedBy) responseHeaders.set("X-Served-By", servedBy)
    if (serviceName) responseHeaders.set("X-Service-Name", serviceName)
    const text = await upstream.text()
    return new Response(text, { status: upstream.status, headers: responseHeaders })
  } catch {
    return null
  }
}
