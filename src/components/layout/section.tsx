import Link from "next/link"

// The padding takes the hit area to 44px without moving the baseline.
export const sectionAction = "-mx-2 -my-3 rounded-md px-2 py-3 text-label font-medium text-accent"

interface Props {
  title: string
  /** Where See all leads. */
  href?: string
  /** A control beside the title instead, such as a button that acts on the section. */
  action?: React.ReactNode
  children: React.ReactNode
}

/** A titled part of a page. No card around it: a grouped list inside brings its own surface. */
export function Section({ title, href, action, children }: Props) {
  return (
    <section className="space-y-3">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-heading font-semibold">{title}</h2>
        {href ? (
          <Link href={href} className={sectionAction}>
            See all
          </Link>
        ) : (
          action
        )}
      </div>
      {children}
    </section>
  )
}
