"use client"

import { useEffect, useState } from "react"
import { places as staticPlaces, type Place } from "@/lib/api"

let cached: Place[] | null = null
let pending: Promise<Place[] | null> | null = null

function loadPlaces(): Promise<Place[] | null> {
  if (cached) return Promise.resolve(cached)
  if (!pending) {
    pending = fetch("/api/catalog/places", { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        const list = data?.places
        if (Array.isArray(list) && list.length > 0) {
          cached = list as Place[]
          return cached
        }
        return null
      })
      .catch(() => null)
      .finally(() => { pending = null })
  }
  return pending
}

export function usePlaces(): Place[] {
  const [places, setPlaces] = useState<Place[]>(cached ?? staticPlaces)
  useEffect(() => {
    let active = true
    void loadPlaces().then((list) => { if (active && list) setPlaces(list) })
    return () => { active = false }
  }, [])
  return places
}
