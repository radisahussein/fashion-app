"use client"

import { useState } from "react"
import { ExternalLink, ImageDown, RefreshCw } from "lucide-react"
import { Button, buttonVariants } from "@/components/ui/button"
import { FieldError } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"

interface Props {
  lookbookId: string
  /** The picture saved last time, if any. */
  savedUrl: string | null
}

/** Saves the lookbook's item photos as one picture to keep or share, and opens the last one saved. */
export function SavePicture({ lookbookId, savedUrl }: Props) {
  const [url, setUrl] = useState(savedUrl)
  const [pending, setPending] = useState(false)
  const [failed, setFailed] = useState(false)

  async function save() {
    setPending(true)
    setFailed(false)
    try {
      const res = await fetch(`/api/composite/trigger?id=${lookbookId}`, { method: "POST" })
      const data = await res.json()
      if (!data.url) throw new Error(data.error)
      setUrl(data.url)
      toast("Picture saved")
    } catch {
      setFailed(true)
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="space-y-2">
      {url ? (
        <div className="flex gap-2">
          <a href={url} target="_blank" rel="noreferrer" className={buttonVariants({ variant: "secondary", className: "flex-1" })}>
            <ExternalLink size={20} strokeWidth={1.75} aria-hidden />
            Open picture
          </a>
          <Button variant="quiet" size="icon" onClick={save} disabled={pending} aria-busy={pending} aria-label="Make the picture again">
            <RefreshCw size={20} strokeWidth={1.75} aria-hidden className={pending ? "animate-spin" : undefined} />
          </Button>
        </div>
      ) : (
        <Button variant="secondary" onClick={save} disabled={pending} aria-busy={pending} className="w-full">
          <ImageDown size={20} strokeWidth={1.75} aria-hidden />
          {pending ? "Making picture…" : "Save as picture"}
        </Button>
      )}
      {failed && (
        <div role="alert">
          <FieldError>Couldn&apos;t make the picture. Check your connection, then try again.</FieldError>
        </div>
      )}
    </div>
  )
}
