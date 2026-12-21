import Link from "next/link"
import Image from "next/image"
import { InLaundryBadge } from "@/components/laundry/in-laundry-badge"
import { ColorDot } from "@/components/ui/chip"
import { ListRow } from "@/components/ui/list"
import { capitalize, cn } from "@/lib/utils"
import type { ClothingItem } from "@/types"

interface PictureProps {
  item: Pick<ClothingItem, "photo_url" | "category">
  /** next/image sizes for the well's rendered width. */
  sizes: string
  dimmed?: boolean
  className?: string
  children?: React.ReactNode
}

/**
 * A garment on its sunken well, whole (object-contain), or its category word when it has no photo.
 * The picture is decorative: the item's name always sits beside it.
 */
export function GarmentPicture({ item, sizes, dimmed, className, children }: PictureProps) {
  return (
    <div className={cn("relative aspect-[3/4] overflow-hidden rounded-md bg-sunken", className)}>
      {item.photo_url ? (
        <Image src={item.photo_url} alt="" fill sizes={sizes} className={cn("object-contain", dimmed && "opacity-55")} />
      ) : (
        <span className="absolute inset-0 flex items-center justify-center text-caption text-ink-2">{capitalize(item.category)}</span>
      )}
      {children}
    </div>
  )
}

interface TileProps {
  item: ClothingItem
  atLaundry?: boolean
  /** The line under the name; the category and colours when not given. */
  caption?: React.ReactNode
  sizes: string
  className?: string
}

/** A garment in the closet grid or a home row: picture, name, then one caption line. */
export function GarmentTile({ item, atLaundry = false, caption, sizes, className }: TileProps) {
  return (
    <Link href={`/closet/${item.id}`} className={cn("press block", className)}>
      <GarmentPicture item={item} sizes={sizes} dimmed={atLaundry}>
        {atLaundry && <InLaundryBadge className="absolute top-2 left-2" />}
      </GarmentPicture>
      <p className="mt-2 line-clamp-2 text-label font-medium">{item.name}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-caption text-ink-2">{caption ?? <ItemMeta item={item} />}</p>
    </Link>
  )
}

/** "Top · Navy, cream" after a dot for each of the first two colours. */
export function ItemMeta({ item }: { item: Pick<ClothingItem, "category" | "colors"> }) {
  return (
    <>
      {item.colors.slice(0, 2).map((color) => (
        <ColorDot key={color} color={color} className="size-3" />
      ))}
      <span className="truncate">{[capitalize(item.category), capitalize(item.colors.join(", "))].filter(Boolean).join(" · ")}</span>
    </>
  )
}

export function GarmentRow({ item, trailing }: { item: ClothingItem; trailing?: React.ReactNode }) {
  return (
    <ListRow
      href={`/closet/${item.id}`}
      leading={<GarmentPicture item={item} sizes="48px" className="w-12 shrink-0 rounded-sm" />}
      title={item.name}
      detail={capitalize(item.category)}
      trailing={trailing}
    />
  )
}
