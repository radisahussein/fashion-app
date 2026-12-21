import Link from "next/link"
import { Plus, Shirt } from "lucide-react"
import { getClothingItems } from "@/lib/db/clothing"
import { getActiveSessionItemIds } from "@/lib/db/laundry"
import { CATEGORIES } from "@/lib/schemas/clothing"
import { capitalize } from "@/lib/utils"
import { GarmentTile } from "@/components/closet/garment-tile"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { buttonVariants } from "@/components/ui/button"
import { chip } from "@/components/ui/chip"
import { EmptyState } from "@/components/ui/empty-state"
import type { ClothingItem } from "@/types"

interface Props {
  searchParams: Promise<{ category?: string }>
}

export default async function ClosetPage({ searchParams }: Props) {
  const { category } = await searchParams
  const active = CATEGORIES.find((c) => c === category)
  const [items, laundryIds] = await Promise.all([getClothingItems(), getActiveSessionItemIds()])
  const shown = active ? items.filter((item) => item.category === active) : items

  return (
    <main className="mx-auto max-w-grid">
      <PageHeader
        title="Closet"
        action={
          <HeaderLink href="/closet/new" icon={Plus}>
            Add item
          </HeaderLink>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          icon={Shirt}
          title="Your closet is empty"
          action={
            <Link href="/closet/new" className={buttonVariants()}>
              <Plus size={20} strokeWidth={1.75} aria-hidden />
              Add item
            </Link>
          }
        >
          Add the clothes you own to log outfits with them.
        </EmptyState>
      ) : (
        <>
          <CategoryFilter items={items} active={active} />
          <ul className="grid grid-cols-[repeat(auto-fill,minmax(156px,1fr))] gap-x-3 gap-y-5 lg:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] lg:gap-x-4">
            {shown.map((item) => (
              <li key={item.id}>
                <GarmentTile item={item} atLaundry={laundryIds.has(item.id)} sizes="(min-width: 1024px) 200px, 50vw" />
              </li>
            ))}
          </ul>
        </>
      )}
    </main>
  )
}

/** Sticks under the top of the screen while the grid scrolls; the paper fill hides what passes under. */
function CategoryFilter({ items, active }: { items: ClothingItem[]; active?: string }) {
  const options = [
    { label: "All", href: "/closet", count: items.length, on: !active },
    ...CATEGORIES.map((c) => ({
      label: capitalize(c),
      href: `/closet?category=${c}`,
      count: items.filter((item) => item.category === c).length,
      on: active === c,
    })),
  ].filter((option) => option.count > 0 || option.on)

  return (
    <nav
      aria-label="Filter by category"
      className="sticky top-0 z-10 -mx-5 mb-4 flex gap-2 overflow-x-auto bg-paper px-5 py-2 [scrollbar-width:none] lg:-mx-8 lg:px-8"
    >
      {options.map((option) => (
        <Link key={option.label} href={option.href} aria-current={option.on ? "page" : undefined} className={chip({ on: option.on })}>
          {option.label}
          <span className="text-ink-2 tabular-nums">{option.count}</span>
        </Link>
      ))}
    </nav>
  )
}
