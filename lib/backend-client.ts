"use client"

import { readStored, writeStored, type Role } from "./storage"

const TOKEN_KEY = "maroc-auth-token"
const CLIENT_ID_KEY = "maroc-client-id"

function getClientId(): string {
  const existing = readStored<string>(CLIENT_ID_KEY, "")
  if (existing) return existing
  const generated = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `visitor-${Date.now()}`
  writeStored(CLIENT_ID_KEY, generated)
  return generated
}

export function getAuthToken(): string {
  return readStored<string>(TOKEN_KEY, "")
}

export function setAuthToken(token: string) {
  writeStored(TOKEN_KEY, token)
}

async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T | null> {
  if (typeof window === "undefined") return null
  try {
    const headers = new Headers(init.headers)
    if (!headers.has("content-type") && init.body) headers.set("content-type", "application/json")
    const token = getAuthToken()
    if (token) headers.set("authorization", `Bearer ${token}`)
    headers.set("x-client-id", getClientId())
    const response = await fetch(url, { ...init, headers })
    if (!response.ok) return null
    return (await response.json()) as T
  } catch {
    return null
  }
}

export async function loginWithBackend(input: { email?: string; password?: string; demoRole?: Role }) {
  const res = await apiRequest<{ user: { id: string; email: string; name: string; role: Role }; token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (res?.token) setAuthToken(res.token)
  return res
}

export async function registerWithBackend(input: { name: string; email: string; password: string }) {
  const res = await apiRequest<{ user: { id: string; email: string; name: string; role: Role }; token: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (res?.token) setAuthToken(res.token)
  return res
}

export async function syncFavoritesFromBackend(): Promise<string[] | null> {
  const res = await apiRequest<{ placeIds: string[] }>("/api/community/favorites")
  return res?.placeIds ?? null
}

export async function pushFavoritesToBackend(placeIds: string[]): Promise<void> {
  await apiRequest("/api/community/favorites", {
    method: "PUT",
    body: JSON.stringify({ placeIds }),
  })
}

export async function fetchItinerariesFromBackend<T>(): Promise<T[] | null> {
  const res = await apiRequest<{ itineraries: T[] }>("/api/community/itineraries")
  return res?.itineraries ?? null
}

export async function saveItineraryToBackend<T>(trip: Record<string, unknown>): Promise<T | null> {
  const res = await apiRequest<{ itinerary: T }>("/api/community/itineraries", {
    method: "POST",
    body: JSON.stringify(trip),
  })
  return res?.itinerary ?? null
}

export async function renameItineraryInBackend(id: string, name: string): Promise<void> {
  await apiRequest(`/api/community/itineraries/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ name }),
  })
}

export async function deleteItineraryFromBackend(id: string): Promise<void> {
  await apiRequest(`/api/community/itineraries/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function fetchContributionsFromBackend<T>(): Promise<T[] | null> {
  const res = await apiRequest<{ contributions: T[] }>("/api/community/contributions")
  return res?.contributions ?? null
}

export async function submitContributionToBackend<T>(payload: Record<string, unknown>): Promise<T | null> {
  const res = await apiRequest<{ contribution: T }>("/api/community/contributions", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return res?.contribution ?? null
}

export async function moderateContributionInBackend(id: string, status: "approved" | "rejected", comment?: string): Promise<void> {
  await apiRequest(`/api/community/contributions/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, comment }),
  })
}

export async function submitFeedbackToBackend(email: string, message: string): Promise<void> {
  await apiRequest("/api/community/feedback", {
    method: "POST",
    body: JSON.stringify({ email, message }),
  })
}
