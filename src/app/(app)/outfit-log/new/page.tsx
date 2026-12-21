import { getLogFormOptions, getLogIdOn } from "@/lib/db/outfit-logs"
import { localDay } from "@/lib/dates"
import { PageHeader } from "@/components/layout/page-header"
import { OutfitLogForm } from "@/components/outfit-log/outfit-log-form"

export default async function NewOutfitLogPage() {
  const today = localDay()
  const [options, todayLogId] = await Promise.all([getLogFormOptions(), getLogIdOn(today)])

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="Log outfit" back={{ href: "/outfit-log", label: "Log" }} />
      <OutfitLogForm {...options} today={today} todayLogId={todayLogId} />
    </main>
  )
}
