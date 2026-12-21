import { Check } from "lucide-react"
import { cva } from "class-variance-authority"
import { SWATCHES } from "@/lib/colors"
import { cn } from "@/lib/utils"

/**
 * 36px tall so rows of chips stay compact; an invisible 4px reach above and below makes each a 44px
 * tap target, and the 8px gaps between rows keep those reaches from overlapping.
 */
export const chip = cva(
  "press relative inline-flex min-h-9 shrink-0 items-center gap-1.5 rounded-full border px-3.5 text-label font-medium text-ink after:absolute after:inset-x-0 after:-inset-y-1",
  { variants: { on: { true: "border-accent bg-accent-soft", false: "border-line bg-surface" } } }
)

interface Props extends Omit<React.ComponentProps<"button">, "role"> {
  on: boolean
  /** radio for a single choice, checkbox (the default) for several. */
  role?: "checkbox" | "radio"
  swatch?: string
}

export function Chip({ on, role = "checkbox", swatch, className, children, ...props }: Props) {
  return (
    <button type="button" role={role} aria-checked={on} className={chip({ on, className })} {...props}>
      {on && <Check size={16} strokeWidth={1.75} aria-hidden className="-ml-0.5 text-accent" />}
      {swatch && <ColorDot color={swatch} />}
      {children}
    </button>
  )
}

export function ColorDot({ color, className }: { color: string; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn("size-3.5 shrink-0 rounded-full bg-line-strong ring-1 ring-line-strong/50 ring-inset", className)}
      style={SWATCHES[color] ? { background: SWATCHES[color] } : undefined}
    />
  )
}
