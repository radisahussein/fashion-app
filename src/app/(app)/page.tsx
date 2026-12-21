import Link from "next/link"
import { ChartColumn, Pencil, Plus } from "lucide-react"
import { getOutfitLogs } from "@/lib/db/outfit-logs"
import { getClothingItems } from "@/lib/db/clothing"
import { getActiveSessionItemIds, getLaundrySessions } from "@/lib/db/laundry"
import { getEmail } from "@/lib/supabase/server"
import { formatDay, localDay } from "@/lib/dates"
import { averageRating } from "@/lib/statistics/insights"
import { lastWornLabel, suggest } from "@/lib/statistics/suggestions"
import { occasionLabel } from "@/lib/schemas/outfit-log"
import { AccountButton } from "@/components/layout/account-button"
import { PageHeader } from "@/components/layout/page-header"
import { Section } from "@/components/layout/section"
import { GarmentTile } from "@/components/closet/garment-tile"
import { LaundrySessionRow } from "@/components/laundry/laundry-session-row"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { Rating } from "@/components/outfit-log/rating"
import { buttonVariants } from "@/components/ui/button"
import { List, ListRow } from "@/components/ui/list"
import type { OutfitLog } from "@/types"

export default async function HomePage() {
  const [logs, allItems, laundrySessions, atLaundry, email] = await Promise.all([
    getOutfitLogs(),
    getClothingItems(),
    getLaundrySessions(),
    getActiveSessionItemIds(),
    getEmail(),
  ])
  const today = localDay()
  const thisMonth = logs.filter((l) => l.worn_date >= `${today.slice(0, 7)}-01`)
  const average = averageRating(thisMonth)
  const yesterdayLog = logs.find((l) => l.worn_date === localDay(1))
  const openLaundry = laundrySessions.filter((s) => s.status !== "completed")
  const { wearAgain, reminders, wornALot } = suggest(allItems, logs, atLaundry)

  return (
    <main className="max-w-list">
      <PageHeader title="Today" action={<AccountButton email={email} />}>
        <p className="mt-1 text-body text-ink-2">{formatDay(today, "long")}</p>
      </PageHeader>

      <div className="space-y-8">
        <TodayBlock logged={logs.find((l) => l.worn_date === today)} suggestion={wearAgain} />

        {reminders.length > 0 && (
          <Section title="Haven't worn in a while" href="/closet">
            <ul className="-mx-5 flex gap-3 overflow-x-auto px-5 [scrollbar-width:none] lg:mx-0 lg:px-0">
              {reminders.slice(0, 6).map(({ item, lastWorn }) => (
                <li key={item.id} className="w-24 shrink-0">
                  <GarmentTile item={item} caption={lastWornLabel(lastWorn, today)} sizes="96px" />
                </li>
              ))}
            </ul>
            {wornALot && (
              <p className="text-label text-ink-2">
                You wore{" "}
                <Link href={`/closet/${wornALot.item.id}`} className="font-medium text-accent">
                  {wornALot.item.name}
                </Link>{" "}
                in {wornALot.count} of your last {wornALot.of} outfits.
              </p>
            )}
          </Section>
        )}

        {openLaundry.length > 0 && (
          <Section title="At laundry" href="/laundry">
            <List>
              {openLaundry.map((s) => (
                <LaundrySessionRow key={s.id} session={s} />
              ))}
            </List>
          </Section>
        )}

        <Section title="Yesterday">
          {yesterdayLog ? (
            <List>
              <ListRow
                href={`/outfit-log/${yesterdayLog.id}`}
                leading={<OutfitFlatLay {...flatLayProps(yesterdayLog)} sizes="48px" className="w-12 shrink-0 rounded-sm" />}
                title={yesterdayLog.occasion ? occasionLabel(yesterdayLog.occasion) : "Outfit"}
                detail={yesterdayLog.items?.map((i) => i.name).join(", ")}
                trailing={<Rating value={yesterdayLog.rating} />}
              />
            </List>
          ) : (
            <p className="text-body text-ink-2">Nothing logged yesterday.</p>
          )}
        </Section>

        <List>
          <ListRow
            href="/statistics"
            leading={
              <span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-sunken text-ink-2">
                <ChartColumn size={20} strokeWidth={1.75} aria-hidden />
              </span>
            }
            title="Statistics"
            detail={[`${thisMonth.length} ${thisMonth.length === 1 ? "outfit" : "outfits"} this month`, average && `${average.toFixed(1)} average`]
              .filter(Boolean)
              .join(" · ")}
          />
        </List>
      </div>
    </main>
  )
}

function flatLayProps(log: OutfitLog) {
  return { photo: log.photo_url, items: log.items ?? [], label: `Outfit of ${formatDay(log.worn_date)}` }
}

/**
 * Today's outfit once it is logged; before that, a past outfit worth wearing again and the way to
 * log today. The picture sits beside its caption; on phones the button spans both below them.
 */
function TodayBlock({ logged, suggestion }: { logged?: OutfitLog; suggestion?: OutfitLog }) {
  const log = logged ?? suggestion
  if (!log) {
    return (
      <section className="space-y-4">
        <p className="text-body text-ink-2">Nothing logged yet today.</p>
        <LogTodayLink />
      </section>
    )
  }
  return (
    <section className="grid grid-cols-[2fr_3fr] items-center gap-4 md:grid-cols-[5fr_7fr] md:gap-x-6">
      <Link href={`/outfit-log/${log.id}`} className="press block md:row-span-2">
        <OutfitFlatLay {...flatLayProps(log)} sizes="(min-width: 768px) 290px, 40vw" />
      </Link>
      <div className="md:self-end">
        <h2 className="text-heading font-semibold">{logged ? "Logged today" : "Wear again"}</h2>
        <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-label text-ink-2">
          {[log.occasion && occasionLabel(log.occasion), !logged && `worn ${formatDay(log.worn_date)}`].filter(Boolean).join(", ")}
          <Rating value={log.rating} />
        </p>
        <p className="mt-2 line-clamp-3 text-label">{(log.items ?? []).map((item) => item.name).join(", ")}</p>
      </div>
      <div className="col-span-2 md:col-span-1 md:self-start">
        {logged ? (
          <Link href={`/outfit-log/${log.id}/edit`} className={buttonVariants({ variant: "secondary", className: "w-full md:w-auto" })}>
            <Pencil size={16} strokeWidth={1.75} aria-hidden />
            Edit
          </Link>
        ) : (
          <LogTodayLink />
        )}
      </div>
    </section>
  )
}

function LogTodayLink() {
  return (
    <Link href="/outfit-log/new" className={buttonVariants({ className: "w-full md:w-auto" })}>
      <Plus size={20} strokeWidth={1.75} aria-hidden />
      Log today&apos;s outfit
    </Link>
  )
}
