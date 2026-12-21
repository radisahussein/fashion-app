import { Star } from "lucide-react"

/** A given rating as one filled star and its number; nothing when the outfit is unrated. */
export function Rating({ value }: { value: number | null }) {
  if (!value) return null
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-label text-ink tabular-nums">
      <Star size={14} strokeWidth={1.75} aria-hidden className="fill-accent text-accent" />
      <span className="sr-only">Rated </span>
      {value}
      <span className="sr-only"> of 5</span>
    </span>
  )
}
