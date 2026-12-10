"use client"

import { readStored, removeStored, writeStored, type Role } from "./storage"

const TOKEN_KEY = "maroc-auth-token"
const USER_KEY = "maroc-auth-user"
const CLIENT_ID_KEY = "maroc-client-id"

export interface AuthUser {
  id: string
  email: string
  name: string
  role: Role
}

function getClientId(): string {
  const existing = readStored<string>(CLIENT_ID_KEY, "")
  if (existing) return existing
  const generated = typeof crypto !== "undefined" && "randomUUID" in crypto ? crypto.randomUUID() : `visitor-${Date.now()}`
  writeStored(CLIENT_ID_KEY, generated)
  return generated
}

function readSession<T>(key: string): T | null {
  if (typeof window === "undefined") return null
  try {
    const raw = window.sessionStorage.getItem(key)
    return raw ? (JSON.parse(raw) as T) : null
  } catch {
    return null
  }
}

function persistAuth(token: string, user: AuthUser, rememberMe = true) {
  if (typeof window === "undefined") return
  if (rememberMe) {
    try { window.sessionStorage.removeItem(TOKEN_KEY); window.sessionStorage.removeItem(USER_KEY) } catch {}
    writeStored(TOKEN_KEY, token)
    writeStored(USER_KEY, user)
  } else {
    removeStored(TOKEN_KEY)
    removeStored(USER_KEY)
    try {
      window.sessionStorage.setItem(TOKEN_KEY, JSON.stringify(token))
      window.sessionStorage.setItem(USER_KEY, JSON.stringify(user))
    } catch {}
  }
}

export function getAuthToken(): string {
  return readSession<string>(TOKEN_KEY) ?? readStored<string>(TOKEN_KEY, "")
}

export function setAuthToken(token: string) {
  writeStored(TOKEN_KEY, token)
}

export function getStoredUser(): AuthUser | null {
  return readSession<AuthUser>(USER_KEY) ?? readStored<AuthUser | null>(USER_KEY, null)
}

export function setStoredUser(user: AuthUser | null) {
  writeStored(USER_KEY, user)
}

export function clearAuth() {
  removeStored(TOKEN_KEY)
  removeStored(USER_KEY)
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.removeItem(TOKEN_KEY)
      window.sessionStorage.removeItem(USER_KEY)
    } catch {}
  }
}

interface ApiResult<T> {
  ok: boolean
  status: number
  data: T | null
  error?: string
  offline?: boolean
}

async function apiRequestDetailed<T>(url: string, init: RequestInit = {}): Promise<ApiResult<T>> {
  if (typeof window === "undefined") return { ok: false, status: 0, data: null, offline: true }
  try {
    const headers = new Headers(init.headers)
    if (!headers.has("content-type") && init.body) headers.set("content-type", "application/json")
    const token = getAuthToken()
    if (token) headers.set("authorization", `Bearer ${token}`)
    headers.set("x-client-id", getClientId())
    const response = await fetch(url, { ...init, headers })
    let body: any = null
    try {
      body = await response.json()
    } catch {
      body = null
    }
    if (!response.ok) {
      return {
        ok: false,
        status: response.status,
        data: null,
        error: typeof body?.error === "string" ? body.error : undefined,
        offline: response.status >= 502,
      }
    }
    return { ok: true, status: response.status, data: body as T }
  } catch {
    return { ok: false, status: 0, data: null, offline: true }
  }
}

async function apiRequest<T>(url: string, init: RequestInit = {}): Promise<T | null> {
  const result = await apiRequestDetailed<T>(url, init)
  return result.ok ? result.data : null
}

export async function loginWithBackend(input: { email?: string; password?: string; demoRole?: Role; rememberMe?: boolean }) {
  const res = await apiRequestDetailed<{ user: AuthUser; token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (res.ok && res.data?.token && res.data?.user) {
    persistAuth(res.data.token, res.data.user, input.rememberMe ?? true)
    return { ok: true as const, status: res.status, user: res.data.user }
  }
  return { ok: false as const, status: res.status, user: null, error: res.error, offline: res.offline }
}

export async function registerWithBackend(input: { name: string; email: string; password: string; rememberMe?: boolean }) {
  const res = await apiRequestDetailed<{ user: AuthUser; token: string }>("/api/auth/register", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (res.ok && res.data?.token && res.data?.user) {
    persistAuth(res.data.token, res.data.user, input.rememberMe ?? true)
    return { ok: true as const, status: res.status, user: res.data.user }
  }
  return { ok: false as const, status: res.status, user: null, error: res.error, offline: res.offline }
}

export async function requestPasswordReset(email: string) {
  const res = await apiRequestDetailed<{ ok: boolean; expiresInMinutes?: number; devResetCode?: string }>("/api/auth/forgot-password", {
    method: "POST",
    body: JSON.stringify({ email }),
  })
  return {
    ok: res.ok,
    status: res.status,
    devResetCode: res.data?.devResetCode,
    expiresInMinutes: res.data?.expiresInMinutes,
    error: res.error,
    offline: res.offline,
  }
}

export async function resetPasswordWithBackend(input: { email: string; code: string; newPassword: string }) {
  const res = await apiRequestDetailed<{ ok: boolean; user?: AuthUser; token?: string }>("/api/auth/reset-password", {
    method: "POST",
    body: JSON.stringify(input),
  })
  if (res.ok && res.data?.token && res.data?.user) {
    persistAuth(res.data.token, res.data.user, true)
    return { ok: true as const, status: res.status, user: res.data.user }
  }
  return { ok: false as const, status: res.status, user: null, error: res.error, offline: res.offline }
}

export async function changePasswordWithBackend(input: { currentPassword: string; newPassword: string }) {
  const res = await apiRequestDetailed<{ ok: boolean }>("/api/auth/change-password", {
    method: "POST",
    body: JSON.stringify(input),
  })
  return { ok: res.ok, status: res.status, error: res.error, offline: res.offline }
}

export async function verifySessionWithBackend(): Promise<{ valid: boolean; user: AuthUser | null; offline?: boolean }> {
  const token = getAuthToken()
  if (!token) return { valid: false, user: null }
  const res = await apiRequestDetailed<{ user: AuthUser }>("/api/auth/me")
  if (res.ok && res.data?.user) {
    setStoredUser(res.data.user)
    return { valid: true, user: res.data.user }
  }
  if (res.offline) {
    return { valid: true, user: getStoredUser(), offline: true }
  }
  if (res.status === 401) {
    clearAuth()
    return { valid: false, user: null }
  }
  return { valid: false, user: getStoredUser() }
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

export async function moderateContributionInBackend(
  id: string,
  status: "pending" | "approved" | "rejected" | "changes-requested",
  comment?: string,
): Promise<void> {
  await apiRequest(`/api/community/contributions/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify({ status, comment }),
  })
}

export async function fetchAdminPlacesFromBackend<T>(): Promise<T[] | null> {
  const res = await apiRequest<{ places: T[] }>("/api/catalog/places?all=1")
  return res?.places ?? null
}

export async function createPlaceInBackend<T>(payload: Record<string, unknown>): Promise<T | null> {
  const res = await apiRequest<{ place: T }>("/api/catalog/places", {
    method: "POST",
    body: JSON.stringify(payload),
  })
  return res?.place ?? null
}

export async function updatePlaceInBackend<T>(id: string, payload: Record<string, unknown>): Promise<T | null> {
  const res = await apiRequest<{ place: T }>(`/api/catalog/places/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
  return res?.place ?? null
}

export async function deletePlaceInBackend(id: string): Promise<boolean> {
  const res = await apiRequestDetailed(`/api/catalog/places/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
  return res.ok
}

export async function fetchUsersFromBackend<T>(): Promise<T[] | null> {
  const res = await apiRequest<{ users: T[] }>("/api/auth/users")
  return res?.users ?? null
}

export async function updateUserInBackend<T>(id: string, payload: Record<string, unknown>) {
  return apiRequestDetailed<{ user: T }>(`/api/auth/users/${encodeURIComponent(id)}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  })
}

export async function deleteUserInBackend(id: string) {
  return apiRequestDetailed<{ deleted: string }>(`/api/auth/users/${encodeURIComponent(id)}`, {
    method: "DELETE",
  })
}

export async function adminResetUserPasswordInBackend(id: string) {
  return apiRequestDetailed<{ ok: boolean; email: string; devResetCode: string; expiresInMinutes: number }>(
    `/api/auth/users/${encodeURIComponent(id)}/reset-password`,
    { method: "POST", body: JSON.stringify({}) },
  )
}

export async function submitFeedbackToBackend(email: string, message: string): Promise<void> {
  await apiRequest("/api/community/feedback", {
    method: "POST",
    body: JSON.stringify({ email, message }),
  })
}
