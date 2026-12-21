import { notFound } from "next/navigation"
import { getLookbook } from "@/lib/db/lookbooks"
import { getClothingItems } from "@/lib/db/clothing"
import { PageHeader } from "@/components/layout/page-header"
import { LookbookForm } from "@/components/lookbook/lookbook-form"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditLookbookPage({ params }: Props) {
  const { id } = await params
  const [lookbook, closetItems] = await Promise.all([getLookbook(id), getClothingItems()])
  if (!lookbook) notFound()

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="Edit lookbook" back={{ href: `/lookbook/${id}`, label: lookbook.name }} />
      <LookbookForm closetItems={closetItems} lookbook={lookbook} />
    </main>
  )
}
