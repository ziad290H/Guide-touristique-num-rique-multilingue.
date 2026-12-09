"use client"

import { useEffect, useState } from "react"
import { featureCopy } from "@/lib/feature-copy"
import type { Locale } from "@/lib/api"

export default function Error({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  const [locale, setLocale] = useState<Locale>("fr")
  useEffect(() => {
    console.error("Maroc Guide route error:", error?.message)
    const match = window.location.pathname.match(/^\/(fr|en|ar)(?:\/|$)/)
    const stored = localStorage.getItem("maroc-locale")
    if (match) setLocale(match[1] as Locale)
    else if (stored === "fr" || stored === "en" || stored === "ar") setLocale(stored)
  }, [error])
  const text = featureCopy[locale]
  const handleRetry = () => {
    if (/ChunkLoadError|Loading chunk|Failed to fetch dynamically imported module/i.test(error?.message || "")) {
      window.location.reload()
      return
    }
    reset()
  }
  return <main className="not-found" dir={locale === "ar" ? "rtl" : "ltr"} role="alert"><p className="eyebrow">MAROC GUIDE</p><h1>{text.error}</h1><button className="primary-button" onClick={handleRetry}>{text.retry}</button></main>
}
