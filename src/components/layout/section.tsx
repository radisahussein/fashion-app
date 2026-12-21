import Link from "next/link"

/** A titled part of a page. No card around it: a grouped list inside brings its own surface. */
export function Section({ title, href, children }: { title: string; href?: string; children: React.ReactNode }) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading font-semibold">{title}</h2>
        {href && (
          // The padding takes the hit area to 44px without moving the baseline.
          <Link href={href} className="-mx-2 -my-3 rounded-md px-2 py-3 text-label font-medium text-accent">
            See all
          </Link>
        )}
      </div>
      {children}
    </section>
  )
}
