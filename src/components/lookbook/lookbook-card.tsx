import Link from "next/link"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import type { Lookbook } from "@/types"

export function LookbookCard({ lookbook }: { lookbook: Lookbook }) {
  const items = lookbook.items ?? []
  return (
    <Link href={`/lookbook/${lookbook.id}`} className="press block">
      <OutfitFlatLay
        photo={lookbook.composite_image_url}
        items={items}
        label={lookbook.name}
        sizes="(min-width: 1024px) 200px, 50vw"
      />
      <p className="mt-2 line-clamp-2 text-label font-medium">{lookbook.name}</p>
      <p className="mt-0.5 text-caption text-ink-2 tabular-nums">
        {items.length} {items.length === 1 ? "item" : "items"}
      </p>
    </Link>
  )
}
