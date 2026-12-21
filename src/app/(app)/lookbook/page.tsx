import Link from "next/link"
import { BookOpen, Plus } from "lucide-react"
import { getLookbooks } from "@/lib/db/lookbooks"
import { LookbookCard } from "@/components/lookbook/lookbook-card"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"

export default async function LookbookPage() {
  const lookbooks = await getLookbooks()

  return (
    <main className="mx-auto max-w-grid">
      <PageHeader
        title="Lookbook"
        action={
          <HeaderLink href="/lookbook/new" icon={Plus}>
            New lookbook
          </HeaderLink>
        }
      />

      {lookbooks.length === 0 ? (
        <EmptyState
          icon={BookOpen}
          title="No lookbooks yet"
          action={
            <Link href="/lookbook/new" className={buttonVariants()}>
              <Plus size={20} strokeWidth={1.75} aria-hidden />
              New lookbook
            </Link>
          }
        >
          Group items you like together and set rules for the outfit.
        </EmptyState>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(156px,1fr))] gap-x-3 gap-y-5 lg:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] lg:gap-x-4">
          {lookbooks.map((lb) => (
            <li key={lb.id}>
              <LookbookCard lookbook={lb} />
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}
