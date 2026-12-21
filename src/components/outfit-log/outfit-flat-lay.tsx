import Image from "next/image"
import { cn } from "@/lib/utils"
import type { ClothingItem } from "@/types"

interface Props {
  /** The outfit's own photo; when there is one it is shown instead of the flat-lay. */
  photo?: string | null
  items: Pick<ClothingItem, "id" | "name" | "photo_url">[]
  /** Names the outfit for screen readers, such as "Outfit of Fri 18 Dec". */
  label: string
  /** next/image sizes for the whole flat-lay; the cells reuse it, as they are never wider. */
  sizes: string
  className?: string
}

/**
 * Where each of up to four pictures sits in the 3:4 box. Every cell is a quarter of the box, so it is
 * 3:4 like garment photos and none is cropped: two sit corner to corner, three as two over one.
 */
const LAYOUT = [
  "",
  "grid-cols-1",
  "grid-cols-2 grid-rows-2 [&>:nth-child(2)]:col-start-2 [&>:nth-child(2)]:row-start-2",
  "grid-cols-4 grid-rows-2 *:col-span-2 [&>:nth-child(3)]:col-start-2",
  "grid-cols-2 grid-rows-2",
]

/**
 * An outfit drawn from its garment pictures on the sunken fill, or its own photo when it has one,
 * always 3:4: give it a width through className.
 */
export function OutfitFlatLay({ photo, items, label, sizes, className }: Props) {
  const box = cn("relative aspect-[3/4] overflow-hidden rounded-md bg-sunken", className)
  if (photo) {
    return (
      <div className={box}>
        <Image src={photo} alt={label} fill sizes={sizes} className="object-cover" />
      </div>
    )
  }
  const shown = [...items].sort((a, b) => Number(!a.photo_url) - Number(!b.photo_url)).slice(0, 4)
  const more = items.length - shown.length
  return (
    <div role="img" aria-label={label} className={cn(box, "grid gap-1", LAYOUT[shown.length])}>
      {shown.map((item) => (
        <div key={item.id} className="relative min-h-0">
          {item.photo_url && <Image src={item.photo_url} alt="" fill sizes={sizes} className="object-cover" />}
        </div>
      ))}
      {more > 0 && (
        <span className="absolute right-1.5 bottom-1.5 rounded-full bg-surface px-2 py-0.5 text-caption font-medium tabular-nums">+{more}</span>
      )}
    </div>
  )
}
