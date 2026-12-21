import { getClothingItems } from "@/lib/db/clothing"
import { PageHeader } from "@/components/layout/page-header"
import { LookbookForm } from "@/components/lookbook/lookbook-form"

export default async function NewLookbookPage() {
  const closetItems = await getClothingItems()

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="New lookbook" back={{ href: "/lookbook", label: "Lookbook" }} />
      <LookbookForm closetItems={closetItems} />
    </main>
  )
}
