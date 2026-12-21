import { Star } from "lucide-react"
import { cn } from "@/lib/utils"

/**
 * A given rating; nothing when the outfit is unrated. In a list it is one filled star and its number;
 * `full` draws all five stars, filled up to the rating, for the outfit's own page.
 */
export function Rating({ value, full }: { value: number | null; full?: boolean }) {
  if (!value) return null
  if (full)
    return (
      <span role="img" aria-label={`Rated ${value} of 5`} className="inline-flex shrink-0 gap-0.5">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={16}
            strokeWidth={1.75}
            aria-hidden
            className={cn(star <= value ? "fill-accent text-accent" : "text-line-strong")}
          />
        ))}
      </span>
    )
  return (
    <span className="inline-flex shrink-0 items-center gap-1 text-label text-ink tabular-nums">
      <Star size={14} strokeWidth={1.75} aria-hidden className="fill-accent text-accent" />
      <span className="sr-only">Rated </span>
      {value}
      <span className="sr-only"> of 5</span>
    </span>
  )
}
