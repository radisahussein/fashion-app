import type { LucideIcon } from "lucide-react"

interface Props {
  icon: LucideIcon
  title: string
  /** One sentence on what the place is for. */
  children: React.ReactNode
  /** The one way forward, usually a primary button. */
  action?: React.ReactNode
}

export function EmptyState({ icon: Icon, title, children, action }: Props) {
  return (
    <div className="flex flex-col items-center py-16 text-center">
      <span className="flex size-14 items-center justify-center rounded-full bg-sunken text-ink-2">
        <Icon size={24} strokeWidth={1.75} aria-hidden />
      </span>
      <h2 className="mt-4 text-heading font-semibold">{title}</h2>
      <p className="mt-1 max-w-[32ch] text-body text-ink-2">{children}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}
