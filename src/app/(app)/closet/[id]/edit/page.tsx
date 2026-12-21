import { notFound } from "next/navigation"
import { getClothingItem } from "@/lib/db/clothing"
import { PageHeader } from "@/components/layout/page-header"
import { ClothingItemForm } from "@/components/closet/clothing-item-form"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditClothingItemPage({ params }: Props) {
  const { id } = await params
  const item = await getClothingItem(id)
  if (!item) notFound()

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="Edit item" back={{ href: `/closet/${id}`, label: item.name }} />
      <ClothingItemForm item={item} />
    </main>
  )
}
