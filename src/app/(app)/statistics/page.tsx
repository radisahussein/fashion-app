import Link from "next/link"
import { CalendarDays, ChartColumn } from "lucide-react"
import { getOutfitStats } from "@/lib/db/statistics"
import { formatDay } from "@/lib/dates"
import { capitalize } from "@/lib/utils"
import { GarmentRow } from "@/components/closet/garment-tile"
import { PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { List, ListRow } from "@/components/ui/list"
import type { ItemStat, OutfitLog } from "@/types"

export default async function StatisticsPage() {
  const stats = await getOutfitStats()

  if (stats.totalLogs === 0) {
    return (
      <main className="mx-auto max-w-list">
        <PageHeader title="Statistics" />
        <EmptyState
          icon={ChartColumn}
          title="No outfits logged yet"
          action={
            <Link href="/outfit-log/new" className={buttonVariants()}>
              <CalendarDays size={20} strokeWidth={1.75} aria-hidden />
              Log today&apos;s outfit
            </Link>
          }
        >
          Log a few outfits to see what you wear most.
        </EmptyState>
      </main>
    )
  }

  const max = stats.categoryBreakdown[0]?.count ?? 0
  return (
    <main className="mx-auto max-w-list">
      <PageHeader title="Statistics" />

      <div className="space-y-8">
        {stats.insights.length > 0 && (
          <div className="space-y-2">
            {stats.insights.map((line) => (
              <p key={line} className="text-body">
                {line}
              </p>
            ))}
          </div>
        )}

        <div>
          <p className="type-number">{stats.totalLogs}</p>
          <p className="mt-1 text-label text-ink-2">outfits logged</p>
        </div>

        {stats.categoryBreakdown.length > 0 && (
          <Section title="Pieces worn by category">
            <p className="-mt-2 text-label text-ink-2">Across every outfit you logged</p>
            <ul className="space-y-3">
              {stats.categoryBreakdown.map(({ category, count }) => (
                <li key={category} className="space-y-1">
                  <div className="flex justify-between text-label">
                    <span>{capitalize(category)}</span>
                    <span className="text-ink-2 tabular-nums">{count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-sunken">
                    <div className="h-full rounded-full bg-ink-2" style={{ width: `${(count / max) * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </Section>
        )}

        {stats.mostWornItems.length > 0 && (
          <Section title="Most worn">
            <ItemStatList items={stats.mostWornItems} />
          </Section>
        )}

        {stats.leastWornItems.length > 0 && (
          <Section title="Least worn">
            <ItemStatList items={stats.leastWornItems} />
          </Section>
        )}

        {stats.mostWornOutfits.length > 0 && (
          <Section title="Most worn outfits">
            <List>
              {stats.mostWornOutfits.map(({ log, count }) => (
                <OutfitRow key={log.id} log={log} detail={log.items?.map((item) => item.name).join(", ")} trailing={times(count)} />
              ))}
            </List>
          </Section>
        )}

        {stats.recentLogs.length > 0 && (
          <Section title="Recent outfits">
            <List>
              {stats.recentLogs.map((log) => (
                <OutfitRow key={log.id} log={log} detail={log.occasion && capitalize(log.occasion)} />
              ))}
            </List>
          </Section>
        )}
      </div>
    </main>
  )
}

const WORN = ["Never", "Once"]
const times = (count: number) => <span className="text-label text-ink-2 tabular-nums">{WORN[count] ?? `${count} times`}</span>

function ItemStatList({ items }: { items: ItemStat[] }) {
  return (
    <List>
      {items.map(({ item, count }) => (
        <GarmentRow key={item.id} item={item} trailing={times(count)} />
      ))}
    </List>
  )
}

function OutfitRow({ log, detail, trailing }: { log: OutfitLog; detail?: string | null; trailing?: React.ReactNode }) {
  return (
    <ListRow
      href={`/outfit-log/${log.id}`}
      leading={
        <OutfitFlatLay
          photo={log.photo_url}
          items={log.items ?? []}
          label={`Outfit of ${formatDay(log.worn_date)}`}
          sizes="48px"
          className="w-12 shrink-0 rounded-sm"
        />
      }
      title={formatDay(log.worn_date)}
      detail={detail}
      trailing={trailing}
    />
  )
}
