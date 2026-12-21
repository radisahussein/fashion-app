import Link from "next/link"
import { Plus, WashingMachine } from "lucide-react"
import { getLaundrySessions } from "@/lib/db/laundry"
import { LaundrySessionRow } from "@/components/laundry/laundry-session-row"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { List } from "@/components/ui/list"

export default async function LaundryPage() {
  const sessions = await getLaundrySessions()

  return (
    <main className="mx-auto max-w-list">
      <PageHeader
        title="Laundry"
        action={
          <HeaderLink href="/laundry/new" icon={Plus}>
            New session
          </HeaderLink>
        }
      />

      {sessions.length === 0 ? (
        <EmptyState
          icon={WashingMachine}
          title="Nothing at the laundry"
          action={
            <Link href="/laundry/new" className={buttonVariants()}>
              <Plus size={20} strokeWidth={1.75} aria-hidden />
              New session
            </Link>
          }
        >
          Note what you drop off, then tick each item when it comes back.
        </EmptyState>
      ) : (
        <List>
          {sessions.map((s) => (
            <LaundrySessionRow key={s.id} session={s} />
          ))}
        </List>
      )}
    </main>
  )
}
