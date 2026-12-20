import Link from "next/link"
import { Plus } from "lucide-react"
import { getClothingItems } from "@/lib/db/clothing"
import { getActiveSessionItemIds } from "@/lib/db/laundry"
import { CATEGORIES } from "@/lib/schemas/clothing"
import { ClothingItemCard } from "@/components/closet/clothing-item-card"
import { cn } from "@/lib/utils"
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
    <main className="px-4 pt-6 pb-6">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Closet</h1>
        <Link
          href="/closet/new"
          className="flex items-center gap-1.5 text-sm font-medium text-primary"
        >
          <Plus size={18} strokeWidth={1.5} />
          Add item
        </Link>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 text-center space-y-3">
          <p className="text-4xl">👗</p>
          <p className="text-base font-semibold">Your closet is empty</p>
          <p className="text-sm text-muted-foreground max-w-[200px]">
            Add your first clothing item to get started
          </p>
          <Link
            href="/closet/new"
            className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-primary text-primary-foreground text-sm font-medium"
          >
            <Plus size={16} strokeWidth={1.5} />
            Add item
          </Link>
        </div>
      ) : (
        <>
          <CategoryFilter items={items} active={active} />
          <div className="grid grid-cols-2 gap-3">
            {shown.map((item) => (
              <ClothingItemCard key={item.id} item={item} isInLaundry={laundryIds.has(item.id)} />
            ))}
          </div>
        </>
      )}
    </main>
  )
}

function CategoryFilter({ items, active }: { items: ClothingItem[]; active?: string }) {
  const chips = [
    { label: "All", href: "/closet", count: items.length, on: !active },
    ...CATEGORIES.map((c) => ({
      label: c,
      href: `/closet?category=${c}`,
      count: items.filter((item) => item.category === c).length,
      on: active === c,
    })),
  ].filter((chip) => chip.count > 0 || chip.on)

  return (
    <nav aria-label="Filter by category" className="flex gap-2 overflow-x-auto pb-1 mb-4 -mx-4 px-4">
      {chips.map((chip) => (
        <Link
          key={chip.label}
          href={chip.href}
          aria-current={chip.on ? "page" : undefined}
          className={cn(
            "shrink-0 text-xs px-3 py-1.5 rounded-full border capitalize transition-colors",
            chip.on ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-muted-foreground"
          )}
        >
          {chip.label} <span className="opacity-70">{chip.count}</span>
        </Link>
      ))}
    </nav>
  )
}
