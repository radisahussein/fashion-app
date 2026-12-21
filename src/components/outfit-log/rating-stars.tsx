"use client"

import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

interface Props {
  value: number | null
  onChange: (rating: number | null) => void
}

/** Five 44px stars as a radio group; picking the current rating again clears it. */
export function RatingStars({ value, onChange }: Props) {
  return (
    <div role="radiogroup" aria-label="Rating" className="-ml-2.5 flex">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          role="radio"
          aria-checked={value === star}
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          onClick={() => onChange(value === star ? null : star)}
          className="press flex size-11 items-center justify-center rounded-md"
        >
          <Star
            size={24}
            strokeWidth={1.75}
            aria-hidden
            className={cn("transition-colors", value !== null && star <= value ? "fill-accent text-accent" : "text-line-strong")}
          />
        </button>
      ))}
    </div>
  )
}
