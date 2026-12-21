"use client"

import { useState } from "react"
import Image from "next/image"
import { Check } from "lucide-react"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { sessionStatus, statusText } from "@/lib/laundry/status"
import { laundrySession } from "@/lib/welcome/sample"
import { cn } from "@/lib/utils"

/** The return checklist with the app's own status rules: tick what came back, end the session, see what is missing. */
export function LaundryDemo() {
  const [back, setBack] = useState<string[]>([])
  const [ended, setEnded] = useState(false)

  const { items } = laundrySession
  const status = sessionStatus(items.map((i) => i.id), back, ended)
  const rows = items.map((item) => ({ item, returned: back.includes(item.id) }))

  const toggle = (id: string) => {
    if (ended) return
    setBack((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  }
  const reset = () => {
    setBack([])
    setEnded(false)
  }

  return (
    <div className="overflow-hidden rounded-lg border border-line bg-surface">
      <div className="flex items-start justify-between gap-3 p-4">
        <div>
          <p className="text-heading font-medium">{laundrySession.place}</p>
          <p className="text-label text-ink-2">{laundrySession.detail}</p>
        </div>
        <Badge tone={status === "completed" ? "sage" : status === "partial" ? "brick" : "amber"}>{statusText(status, rows)}</Badge>
      </div>
      <ul className="border-t border-line">
        {rows.map(({ item, returned }) => (
          <li key={item.id} className="border-b border-line last:border-b-0">
            <button
              type="button"
              role="checkbox"
              aria-checked={returned}
              disabled={ended}
              onClick={() => toggle(item.id)}
              className="press flex w-full items-center gap-3 px-4 py-3 text-left disabled:cursor-default"
            >
              <span className="relative h-12 w-9 shrink-0 overflow-hidden rounded-sm bg-sunken">
                <Image src={item.photo_url!} alt="" fill sizes="36px" className="object-contain" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block text-body">{item.name}</span>
                <span className={cn("block text-caption", ended && !returned ? "font-medium text-brick" : "text-ink-2")}>
                  {returned ? "Back" : ended ? "Missing" : "At the laundry"}
                </span>
              </span>
              <span
                aria-hidden
                className={cn(
                  "flex size-7 items-center justify-center rounded-md border",
                  returned ? "border-accent bg-accent text-white" : "border-line-strong bg-surface"
                )}
              >
                {returned && <Check size={16} strokeWidth={2.5} />}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-center gap-3 p-4">
        {ended ? (
          <Button variant="secondary" onClick={reset}>
            Start over
          </Button>
        ) : (
          <Button variant="secondary" onClick={() => setEnded(true)}>
            End session
          </Button>
        )}
        <p role="status" className="text-caption text-ink-2">
          {ended
            ? status === "completed"
              ? "Everything came home."
              : "Anything unticked is marked missing, so it never goes unnoticed."
            : "Tick two, then end it."}
        </p>
      </div>
    </div>
  )
}
