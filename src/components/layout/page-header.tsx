import Link from "next/link"
import { ChevronLeft, type LucideIcon } from "lucide-react"
import { buttonVariants } from "@/components/ui/button"

interface Props {
  title: string
  /** The parent page: a detail or form page names it in a back button above a smaller title. */
  back?: { href: string; label: string }
  /** One 44px button on the right, such as Add item or Edit. */
  action?: React.ReactNode
  /** A line under the title. */
  children?: React.ReactNode
}

export function PageHeader({ title, back, action, children }: Props) {
  return (
    <header className="mb-6">
      {back && (
        <Link
          href={back.href}
          className="press -ml-2 inline-flex h-11 max-w-full items-center gap-0.5 rounded-md pr-2 text-body font-medium text-accent"
        >
          <ChevronLeft size={20} strokeWidth={1.75} aria-hidden className="shrink-0" />
          <span className="truncate">{back.label}</span>
        </Link>
      )}
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 pt-1">
          <h1 className={back ? "type-title" : "type-display"}>{title}</h1>
          {children}
        </div>
        {action && <div className="flex shrink-0 items-center gap-1">{action}</div>}
      </div>
    </header>
  )
}

/** The header's one action, such as Add item or Edit: an icon and a word, 44px tall. */
export function HeaderLink({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <Link href={href} className={buttonVariants({ variant: "quiet", className: "-mr-3 px-3" })}>
      <Icon size={20} strokeWidth={1.75} aria-hidden />
      {children}
    </Link>
  )
}
