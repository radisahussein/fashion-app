"use client"

import { useEffect, useState } from "react"
import { Check } from "lucide-react"

const EVENT = "wardrobe:toast"
const SHOWN_FOR = 3500

/** Confirms a finished action, such as "Outfit logged", in the one Toaster the root layout mounts. */
export function toast(message: string) {
  window.dispatchEvent(new CustomEvent(EVENT, { detail: message }))
}

/**
 * One message at a time: a new one replaces the last and restarts the timer. The region stays
 * mounted so screen readers announce each message; when hidden it keeps its last words for the exit.
 */
export function Toaster() {
  const [message, setMessage] = useState({ text: "", shown: false, id: 0 })

  useEffect(() => {
    const show = (e: Event) => setMessage({ text: (e as CustomEvent<string>).detail, shown: true, id: Date.now() })
    window.addEventListener(EVENT, show)
    return () => window.removeEventListener(EVENT, show)
  }, [])

  useEffect(() => {
    if (!message.shown) return
    const timer = setTimeout(() => setMessage((m) => ({ ...m, shown: false })), SHOWN_FOR)
    return () => clearTimeout(timer)
  }, [message.id, message.shown])

  return (
    <div role="status" className="toast" data-shown={message.shown}>
      {message.text && (
        <>
          <Check size={16} strokeWidth={2} className="shrink-0 text-sage" aria-hidden />
          {message.text}
        </>
      )}
    </div>
  )
}
