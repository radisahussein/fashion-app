import { PageHeader } from "@/components/layout/page-header"
import { ClothingItemForm } from "@/components/closet/clothing-item-form"

export default function NewClosetItemPage() {
  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="Add item" back={{ href: "/closet", label: "Closet" }} />
      <ClothingItemForm />
    </main>
  )
}
