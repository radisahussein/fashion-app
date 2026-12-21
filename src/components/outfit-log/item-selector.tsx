"use client"

import { useState } from "react"
import { Check, Search } from "lucide-react"
import { Chip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"
import { GarmentPicture } from "@/components/closet/garment-tile"
import { InLaundryBadge } from "@/components/laundry/in-laundry-badge"
import { CATEGORIES } from "@/lib/schemas/clothing"
import { capitalize, cn } from "@/lib/utils"
import type { Category, ClothingItem } from "@/types"

interface Props {
  items: ClothingItem[]
  selected: string[]
  onChange: (ids: string[]) => void
  inLaundry?: string[]
}

/** The whole closet as pickable tiles, under a strip that stays in reach while the grid scrolls. */
export function ItemSelector({ items, selected, onChange, inLaundry = [] }: Props) {
  const [query, setQuery] = useState("")
  const [category, setCategory] = useState<Category>()
  // What was picked when the form opened leads, so an edit starts on the outfit; later picks stay where they are.
  const [pickedAtOpen] = useState(() => new Set(selected))
  const words = query.trim().toLowerCase()
  const shown = items
    .filter((item) => (!category || item.category === category) && `${item.name} ${item.category}`.toLowerCase().includes(words))
    .sort((a, b) => Number(pickedAtOpen.has(b.id)) - Number(pickedAtOpen.has(a.id)))

  function toggle(id: string) {
    onChange(selected.includes(id) ? selected.filter((s) => s !== id) : [...selected, id])
  }

  return (
    <div className="space-y-3">
      <div className="sticky top-0 z-10 -mx-5 space-y-2 bg-paper px-5 py-2 lg:mx-0 lg:px-0">
        <div className="relative">
          <Search size={16} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-2" />
          <Input type="search" value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search items" aria-label="Search items" className="pl-10" />
        </div>
        <CategoryChips items={items} value={category} onChange={setCategory} />
      </div>

      {shown.length === 0 ? (
        <p className="py-4 text-center text-label text-ink-2">No items match “{query}”.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-x-3 gap-y-4">
          {shown.map((item) => (
            <li key={item.id}>
              <PickTile item={item} on={selected.includes(item.id)} atLaundry={inLaundry.includes(item.id)} onToggle={() => toggle(item.id)} />
            </li>
          ))}
        </ul>
      )}

      <p className="sr-only" aria-live="polite">
        {selected.length} {selected.length === 1 ? "item" : "items"} picked
      </p>
    </div>
  )
}

function CategoryChips({ items, value, onChange }: { items: ClothingItem[]; value?: Category; onChange: (category?: Category) => void }) {
  const present = CATEGORIES.filter((c) => items.some((item) => item.category === c))
  // py-1 keeps the chips' tap reach inside the scroller, which would otherwise scroll by it; -my-1 keeps the height.
  return (
    <div role="radiogroup" aria-label="Show" className="-mx-5 -my-1 flex gap-2 overflow-x-auto px-5 py-1 [scrollbar-width:none] md:flex-wrap lg:mx-0 lg:px-0">
      <Chip role="radio" on={!value} onClick={() => onChange(undefined)}>
        All
      </Chip>
      {present.map((c) => (
        <Chip key={c} role="radio" on={value === c} onClick={() => onChange(c)}>
          {capitalize(c)}
        </Chip>
      ))}
    </div>
  )
}

interface TileProps {
  item: ClothingItem
  on: boolean
  atLaundry: boolean
  onToggle: () => void
}

function PickTile({ item, on, atLaundry, onToggle }: TileProps) {
  return (
    <button type="button" aria-pressed={on} onClick={onToggle} className="press block w-full text-left">
      <GarmentPicture item={item} sizes="120px" dimmed={atLaundry} className={cn("ring-accent transition-shadow", on && "ring-2")}>
        {atLaundry && <InLaundryBadge className="absolute bottom-1.5 left-1.5" />}
        {on && (
          <span className="pop-in absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-accent text-white">
            <Check size={16} strokeWidth={2} aria-hidden />
          </span>
        )}
      </GarmentPicture>
      <p className="mt-1.5 line-clamp-2 text-label font-medium">{item.name}</p>
    </button>
  )
}
