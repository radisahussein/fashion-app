"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Camera } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/label"

const MAX_SIDE = 1600

// Server actions take 1 MB by default and Vercel functions 4.5 MB, while phone photos are often
// larger; a 1600 px JPEG is usually 200-500 KB.
async function shrinkPhoto(file: File): Promise<File> {
  const bitmap = await createImageBitmap(file)
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const canvas = document.createElement("canvas")
  canvas.width = Math.round(bitmap.width * scale)
  canvas.height = Math.round(bitmap.height * scale)
  const context = canvas.getContext("2d")!
  context.fillStyle = "#fff" // JPEG has no transparency; cut-out PNGs would turn black
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
  bitmap.close()
  const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, "image/jpeg", 0.85))
  if (!blob) throw new Error("Could not encode the photo")
  return new File([blob], "photo.jpg", { type: "image/jpeg" })
}

interface Props {
  initialUrl: string | null
  label: string
  alt: string
  /** A shrunk photo when one is picked, null when the photo is removed. */
  onChange: (photo: File | null) => void
}

/** A wide well that opens the camera or library; once filled, the 3:4 photo with Replace and Remove beside it. */
export function PhotoPicker({ initialUrl, label, alt, onChange }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [preview, setPreview] = useState(initialUrl)
  const [error, setError] = useState<string | null>(null)

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    try {
      const photo = await shrinkPhoto(file)
      setPreview(URL.createObjectURL(photo))
      setError(null)
      onChange(photo)
    } catch {
      setError("Couldn't read this photo. Try another one.")
    }
  }

  function remove() {
    setPreview(null)
    if (inputRef.current) inputRef.current.value = ""
    onChange(null)
  }

  const open = () => inputRef.current?.click()
  return (
    <div className="space-y-2">
      <div className="flex items-end gap-4">
        {preview ? (
          <>
            <div className="relative aspect-[3/4] w-36 shrink-0 overflow-hidden rounded-md bg-sunken">
              <Image src={preview} alt={alt} fill sizes="144px" className="object-contain" />
            </div>
            <div className="flex flex-col gap-2">
              <Button type="button" variant="secondary" onClick={open}>
                Replace
              </Button>
              <Button type="button" variant="danger" onClick={remove}>
                Remove
              </Button>
            </div>
          </>
        ) : (
          <button
            type="button"
            onClick={open}
            className="press flex h-32 w-full flex-col items-center justify-center gap-2 rounded-md border border-dashed border-line-strong bg-sunken text-label font-medium text-ink-2"
          >
            <Camera size={24} strokeWidth={1.75} aria-hidden />
            {label}
          </button>
        )}
      </div>
      {/* Unnamed on purpose: the form sends the shrunk copy, never the original file. */}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={pick} />
      {error && <FieldError>{error}</FieldError>}
    </div>
  )
}
