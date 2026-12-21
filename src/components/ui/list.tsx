import Link from "next/link"
import { ChevronRight } from "lucide-react"
import { cn } from "@/lib/utils"

/** A grouped list: one surface, rows divided by hairlines inset 16px. */
export function List({ className, children }: { className?: string; children: React.ReactNode }) {
  return <ul className={cn("overflow-hidden rounded-lg border border-line bg-surface", className)}>{children}</ul>
}

interface RowProps {
  title: React.ReactNode
  detail?: React.ReactNode
  /** A thumbnail or icon before the text. */
  leading?: React.ReactNode
  /** A value or status after the text. */
  trailing?: React.ReactNode
  href?: string
  className?: string
}

/** A list item with the hairline above it, inset 16px; every row of a List uses it. */
export const listItem =
  "relative not-first:before:absolute not-first:before:inset-x-0 not-first:before:left-4 not-first:before:top-0 not-first:before:border-t not-first:before:border-line"

export function ListRow({ title, detail, leading, trailing, href, className }: RowProps) {
  const body = (
    <>
      {leading}
      <div className="min-w-0 flex-1">
        <p className="truncate text-body font-medium">{title}</p>
        {detail && <p className="truncate text-label text-ink-2">{detail}</p>}
      </div>
      {trailing}
      {href && <ChevronRight size={16} strokeWidth={1.75} aria-hidden className="shrink-0 text-ink-2" />}
    </>
  )
  const row = cn("flex min-h-14 items-center gap-3 px-4 py-3", className)
  return (
    <li className={listItem}>
      {href ? (
        <Link href={href} className={cn(row, "transition-colors active:bg-sunken hover:bg-sunken/60")}>
          {body}
        </Link>
      ) : (
        <div className={row}>{body}</div>
      )}
    </li>
  )
}
