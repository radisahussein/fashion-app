import { getClothingItems } from "@/lib/db/clothing"
import { getActiveSessionItemIds } from "@/lib/db/laundry"
import { localDay } from "@/lib/dates"
import { PageHeader } from "@/components/layout/page-header"
import { LaundrySessionForm } from "@/components/laundry/laundry-session-form"

export default async function NewLaundryPage() {
  const [allItems, activeIds] = await Promise.all([getClothingItems(), getActiveSessionItemIds()])
  const availableItems = allItems.filter((i) => !activeIds.has(i.id))

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="New session" back={{ href: "/laundry", label: "Laundry" }} />
      <LaundrySessionForm availableItems={availableItems} today={localDay()} />
    </main>
  )
}
