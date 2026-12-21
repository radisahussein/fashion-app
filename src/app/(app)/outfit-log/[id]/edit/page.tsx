import { notFound } from "next/navigation"
import { getLogFormOptions, getOutfitLog } from "@/lib/db/outfit-logs"
import { formatDay, localDay } from "@/lib/dates"
import { PageHeader } from "@/components/layout/page-header"
import { OutfitLogForm } from "@/components/outfit-log/outfit-log-form"

interface Props {
  params: Promise<{ id: string }>
}

export default async function EditOutfitLogPage({ params }: Props) {
  const { id } = await params
  const [log, options] = await Promise.all([getOutfitLog(id), getLogFormOptions()])
  if (!log) notFound()

  return (
    <main className="mx-auto max-w-form">
      <PageHeader title="Edit outfit" back={{ href: `/outfit-log/${id}`, label: formatDay(log.worn_date) }} />
      <OutfitLogForm {...options} log={log} today={localDay()} />
    </main>
  )
}
