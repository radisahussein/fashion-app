import { notFound } from "next/navigation"
import { getLaundrySession } from "@/lib/db/laundry"
import { formatDay } from "@/lib/dates"
import { LaundryStatus } from "@/components/laundry/laundry-status"
import { ReturnChecklist } from "@/components/laundry/return-checklist"
import { PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { DeleteButton } from "@/components/ui/delete-button"
import { List, ListRow } from "@/components/ui/list"
import { deleteLaundrySessionAction } from "@/app/actions/laundry"

interface Props {
  params: Promise<{ id: string }>
}

export default async function LaundrySessionPage({ params }: Props) {
  const { id } = await params
  const session = await getLaundrySession(id)
  if (!session) notFound()
  const facts = [
    ["Dropped off", formatDay(session.start_date, "year")],
    ["Picked up", session.end_date && formatDay(session.end_date, "year")],
    ["Price", session.price != null && formatPrice(session.price)],
    ["Weight", session.weight_kg != null && `${session.weight_kg} kg`],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <main className="mx-auto max-w-list">
      <PageHeader title={session.location_name} back={{ href: "/laundry", label: "Laundry" }}>
        <div className="mt-2">
          <LaundryStatus session={session} />
        </div>
      </PageHeader>

      <div className="space-y-8">
        <List>
          {facts.map(([label, value]) => (
            <ListRow key={label} title={label} trailing={<span className="text-body text-ink-2 tabular-nums">{value}</span>} />
          ))}
        </List>
        {session.notes && <p className="text-body whitespace-pre-line">{session.notes}</p>}
        <Section title="Return checklist">
          <ReturnChecklist session={session} />
        </Section>
        <DeleteButton
          id={id}
          action={deleteLaundrySessionAction}
          label="Delete session"
          question="Delete this session?"
          description="The items stay in your closet."
          done="Session deleted"
          redirectTo="/laundry"
        />
      </div>
    </main>
  )
}

// No currency is stored, so the price shows as a plain amount in the reader's number format.
function formatPrice(price: number) {
  return new Intl.NumberFormat(undefined, { minimumFractionDigits: Number.isInteger(price) ? 0 : 2 }).format(price)
}
