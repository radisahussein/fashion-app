import type { LucideIcon } from "lucide-react"
import { cn } from "@/lib/utils"

const TONES = {
  neutral: "bg-sunken text-ink",
  sage: "bg-sage-soft text-sage",
  amber: "bg-amber-soft text-amber",
  brick: "bg-brick-soft text-brick",
}

interface Props {
  tone?: keyof typeof TONES
  icon?: LucideIcon
  className?: string
  children: React.ReactNode
}

/** A status: a soft fill, its state's colour, and an icon or a word so colour is never the only cue. */
export function Badge({ tone = "neutral", icon: Icon, className, children }: Props) {
  return (
    <span className={cn("inline-flex items-center gap-1 rounded-full px-2 py-1 text-caption font-medium whitespace-nowrap", TONES[tone], className)}>
      {Icon && <Icon size={14} strokeWidth={1.75} aria-hidden />}
      {children}
    </span>
  )
}
