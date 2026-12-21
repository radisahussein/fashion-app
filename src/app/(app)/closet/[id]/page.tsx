import { notFound } from "next/navigation"
import { Pencil } from "lucide-react"
import { getClothingItem } from "@/lib/db/clothing"
import { getActiveSessionItemIds } from "@/lib/db/laundry"
import { formatDay } from "@/lib/dates"
import { GarmentPicture, ItemMeta } from "@/components/closet/garment-tile"
import { InLaundryBadge } from "@/components/laundry/in-laundry-badge"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { DeleteButton } from "@/components/ui/delete-button"
import { List, ListRow } from "@/components/ui/list"
import { deleteClothingItemAction } from "@/app/actions/clothing"

interface Props {
  params: Promise<{ id: string }>
}

export default async function ClothingItemPage({ params }: Props) {
  const { id } = await params
  const [item, laundryIds] = await Promise.all([getClothingItem(id), getActiveSessionItemIds()])
  if (!item) notFound()
  const atLaundry = laundryIds.has(item.id)
  const facts = [
    ["Brand or store", item.brand],
    ["Size", item.size],
    ["Purchased", item.date_purchased && formatDay(item.date_purchased, "year")],
  ].filter((fact): fact is [string, string] => Boolean(fact[1]))

  return (
    <main className="mx-auto max-w-list">
      <PageHeader
        title={item.name}
        back={{ href: "/closet", label: "Closet" }}
        action={
          <HeaderLink href={`/closet/${id}/edit`} icon={Pencil}>
            Edit
          </HeaderLink>
        }
      >
        <p className="mt-1 flex items-center gap-1.5 text-label text-ink-2">
          <ItemMeta item={item} />
        </p>
      </PageHeader>

      <div className="grid gap-6 md:grid-cols-[5fr_7fr] md:items-start">
        <GarmentPicture item={item} sizes="(min-width: 768px) 300px, 100vw" className="md:sticky md:top-8">
          {atLaundry && <InLaundryBadge className="absolute top-3 left-3" />}
        </GarmentPicture>
        <div className="space-y-6">
          {facts.length > 0 && (
            <List>
              {facts.map(([label, value]) => (
                <ListRow key={label} title={label} trailing={<span className="max-w-[60%] truncate text-body text-ink-2">{value}</span>} />
              ))}
            </List>
          )}
          {item.notes && <p className="text-body whitespace-pre-line">{item.notes}</p>}
          <DeleteButton
            id={id}
            action={deleteClothingItemAction}
            label="Delete item"
            question="Delete this item?"
            description="It also comes out of every outfit, lookbook and laundry session it is in. This can't be undone."
            done="Item deleted"
            redirectTo="/closet"
          />
        </div>
      </div>
    </main>
  )
}
