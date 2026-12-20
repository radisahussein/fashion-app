import Link from "next/link"
import { ChevronRight } from "lucide-react"

export function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <div className="rounded-2xl bg-card border border-border p-4 shadow-[0_2px_12px_rgba(45,38,38,0.06)] space-y-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{title}</p>
        {href && (
          <Link href={href} className="text-muted-foreground">
            <ChevronRight size={14} />
          </Link>
        )}
      </div>
      {children}
    </div>
  )
}
