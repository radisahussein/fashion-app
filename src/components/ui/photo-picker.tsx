"use client"

import { useRef, useState } from "react"
import Image from "next/image"
import { Camera, X } from "lucide-react"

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
  className: string
  /** A shrunk photo when one is picked, null when the photo is removed. */
  onChange: (photo: File | null) => void
}

export function PhotoPicker({ initialUrl, label, alt, className, onChange }: Props) {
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
      setError("Could not read this photo. Try another one.")
    }
  }

  function remove(e: React.MouseEvent) {
    e.stopPropagation()
    setPreview(null)
    if (inputRef.current) inputRef.current.value = ""
    onChange(null)
  }

  return (
    <>
      <div
        className={`${className} rounded-2xl border-2 border-dashed border-border bg-muted flex items-center justify-center cursor-pointer relative overflow-hidden`}
        onClick={() => inputRef.current?.click()}
      >
        {preview ? (
          <>
            <Image src={preview} alt={alt} fill className="object-cover" />
            <button
              type="button"
              aria-label="Remove photo"
              className="absolute top-2 right-2 w-6 h-6 rounded-full bg-black/50 text-white flex items-center justify-center"
              onClick={remove}
            >
              <X size={12} />
            </button>
          </>
        ) : (
          <div className="flex flex-col items-center gap-2 text-muted-foreground">
            <Camera size={24} strokeWidth={1.5} />
            <span className="text-xs">{label}</span>
          </div>
        )}
      </div>
      {/* Unnamed on purpose: the form sends the shrunk copy, never the original file. */}
      <input ref={inputRef} type="file" accept="image/*" className="hidden" onChange={pick} />
      {error && <p className="text-xs text-destructive mt-1.5">{error}</p>}
    </>
  )
}
