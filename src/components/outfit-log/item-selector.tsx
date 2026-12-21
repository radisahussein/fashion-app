"use client"

import { useState } from "react"
import { Check, Search } from "lucide-react"
import { Input } from "@/components/ui/input"
import { GarmentPicture } from "@/components/closet/garment-tile"
import { InLaundryBadge } from "@/components/laundry/in-laundry-badge"
import { cn } from "@/lib/utils"
import type { ClothingItem } from "@/types"

interface Props {
  items: ClothingItem[]
  selected: string[]
  onChange: (ids: string[]) => void
  inLaundry?: string[]
}

export function ItemSelector({ items, selected, onChange, inLaundry = [] }: Props) {
  const [query, setQuery] = useState("")

  const filtered = items.filter(
    (item) =>
      item.name.toLowerCase().includes(query.toLowerCase()) ||
      item.category.toLowerCase().includes(query.toLowerCase())
  )

  function toggle(id: string) {
    if (selected.includes(id)) {
      onChange(selected.filter((s) => s !== id))
    } else {
      onChange([...selected, id])
    }
  }

  return (
    <div className="space-y-3">
      <div className="relative">
        <Search size={16} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute top-1/2 left-3.5 -translate-y-1/2 text-ink-2" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search items" aria-label="Search items" className="pl-10" />
      </div>

      {filtered.length === 0 ? (
        <p className="py-4 text-center text-label text-ink-2">No items match “{query}”.</p>
      ) : (
        <ul className="grid grid-cols-[repeat(auto-fill,minmax(100px,1fr))] gap-x-3 gap-y-4">
          {filtered.map((item) => {
            const on = selected.includes(item.id)
            const atLaundry = inLaundry.includes(item.id)
            return (
              <li key={item.id}>
                <button type="button" aria-pressed={on} onClick={() => toggle(item.id)} className="press block w-full text-left">
                  <GarmentPicture
                    item={item}
                    sizes="120px"
                    dimmed={atLaundry}
                    className={cn("ring-accent transition-shadow", on && "ring-2")}
                  >
                    {atLaundry && <InLaundryBadge className="absolute top-1.5 left-1.5" />}
                    {on && (
                      <span className="absolute top-1.5 right-1.5 flex size-6 items-center justify-center rounded-full bg-accent text-white">
                        <Check size={16} strokeWidth={2} aria-hidden />
                      </span>
                    )}
                  </GarmentPicture>
                  <p className="mt-1.5 line-clamp-2 text-label font-medium">{item.name}</p>
                </button>
              </li>
            )
          })}
        </ul>
      )}

      <p className="text-label text-ink-2 tabular-nums" aria-live="polite">
        {selected.length} {selected.length === 1 ? "item" : "items"} picked
      </p>
    </div>
  )
}
