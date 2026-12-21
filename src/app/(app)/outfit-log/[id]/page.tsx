import { notFound } from "next/navigation"
import { Pencil } from "lucide-react"
import { getOutfitLog } from "@/lib/db/outfit-logs"
import { formatDay } from "@/lib/dates"
import { occasionLabel } from "@/lib/schemas/outfit-log"
import { GarmentRow } from "@/components/closet/garment-tile"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { Rating } from "@/components/outfit-log/rating"
import { DeleteButton } from "@/components/ui/delete-button"
import { List } from "@/components/ui/list"
import { deleteOutfitLogAction } from "@/app/actions/outfit-logs"

interface Props {
  params: Promise<{ id: string }>
}

export default async function OutfitLogDetailPage({ params }: Props) {
  const { id } = await params
  const log = await getOutfitLog(id)
  if (!log) notFound()
  const items = log.items ?? []

  return (
    <main className="mx-auto max-w-list">
      <PageHeader
        title={formatDay(log.worn_date, "long")}
        back={{ href: "/outfit-log", label: "Log" }}
        action={
          <HeaderLink href={`/outfit-log/${id}/edit`} icon={Pencil}>
            Edit
          </HeaderLink>
        }
      >
        {(log.occasion || log.rating) && (
          <p className="mt-1 flex items-center gap-3 text-body text-ink-2">
            {log.occasion && occasionLabel(log.occasion)}
            <Rating value={log.rating} full />
          </p>
        )}
      </PageHeader>

      <div className="grid gap-6 md:grid-cols-[5fr_7fr] md:items-start">
        <OutfitFlatLay
          photo={log.photo_url}
          items={items}
          label={`Outfit of ${formatDay(log.worn_date)}`}
          sizes="(min-width: 768px) 300px, 100vw"
          className="md:sticky md:top-8"
        />
        <div className="space-y-8">
          {items.length > 0 && (
            <Section title="Items worn">
              <List>
                {items.map((item) => (
                  <GarmentRow key={item.id} item={item} />
                ))}
              </List>
            </Section>
          )}
          {log.notes && (
            <Section title="Notes">
              <p className="text-body whitespace-pre-line">{log.notes}</p>
            </Section>
          )}
          <DeleteButton
            id={id}
            action={deleteOutfitLogAction}
            label="Delete outfit"
            question="Delete this outfit?"
            done="Outfit deleted"
            redirectTo="/outfit-log"
          />
        </div>
      </div>
    </main>
  )
}
