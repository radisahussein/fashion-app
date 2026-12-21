import Link from "next/link"
import { CalendarDays, ChartColumn, ChevronLeft, ChevronRight, Plus } from "lucide-react"
import { format, parseISO } from "date-fns"
import { getOutfitLogs } from "@/lib/db/outfit-logs"
import { formatDay, groupByWeek, localDay, monthParam, shiftMonth } from "@/lib/dates"
import { occasionLabel } from "@/lib/schemas/outfit-log"
import { HeaderLink, PageHeader } from "@/components/layout/page-header"
import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { Rating } from "@/components/outfit-log/rating"
import { buttonVariants } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"
import { List, ListRow } from "@/components/ui/list"

interface Props {
  searchParams: Promise<{ month?: string }>
}

export default async function OutfitLogPage({ searchParams }: Props) {
  const month = monthParam((await searchParams).month)
  const logs = await getOutfitLogs(month)
  const monthName = format(parseISO(`${month}-01`), "MMMM yyyy")

  return (
    <main className="mx-auto max-w-list">
      <PageHeader
        title="Log"
        action={
          <>
            <Link href="/statistics" aria-label="Statistics" className={buttonVariants({ variant: "quiet", size: "icon" })}>
              <ChartColumn size={20} strokeWidth={1.75} aria-hidden />
            </Link>
            <HeaderLink href="/outfit-log/new" icon={Plus}>
              Log outfit
            </HeaderLink>
          </>
        }
      />

      <MonthNav month={month} name={monthName} />

      {logs.length === 0 ? (
        <EmptyState
          icon={CalendarDays}
          title={`Nothing logged in ${monthName}`}
          action={
            <Link href="/outfit-log/new" className={buttonVariants()}>
              <Plus size={20} strokeWidth={1.75} aria-hidden />
              Log today&apos;s outfit
            </Link>
          }
        >
          Log what you wear each day to see what you reach for.
        </EmptyState>
      ) : (
        <div className="space-y-8">
          {groupByWeek(logs).map((week) => (
            <section key={week.label}>
              <h3 className="type-group mb-2">{week.label}</h3>
              <List>
                {week.days.map((log) => (
                  <ListRow
                    key={log.id}
                    href={`/outfit-log/${log.id}`}
                    leading={
                      <OutfitFlatLay
                        photo={log.photo_url}
                        items={log.items ?? []}
                        label={`Outfit of ${formatDay(log.worn_date)}`}
                        sizes="64px"
                        className="w-15 shrink-0 rounded-sm"
                      />
                    }
                    title={formatDay(log.worn_date, "weekday")}
                    detail={
                      <>
                        <span className="flex items-center gap-2">
                          {log.occasion && occasionLabel(log.occasion)}
                          <Rating value={log.rating} />
                        </span>
                        <span className="block truncate">{log.items?.map((i) => i.name).join(", ")}</span>
                      </>
                    }
                  />
                ))}
              </List>
            </section>
          ))}
        </div>
      )}
    </main>
  )
}

function MonthNav({ month, name }: { month: string; name: string }) {
  const next = shiftMonth(month, 1)
  const arrow = buttonVariants({ variant: "quiet", size: "icon" })
  return (
    <nav aria-label="Month" className="mb-4 flex items-center justify-between">
      <Link href={`/outfit-log?month=${shiftMonth(month, -1)}`} aria-label="Previous month" className={arrow}>
        <ChevronLeft size={20} strokeWidth={1.75} aria-hidden />
      </Link>
      <h2 className="type-title">{name}</h2>
      {next <= localDay().slice(0, 7) ? (
        <Link href={`/outfit-log?month=${next}`} aria-label="Next month" className={arrow}>
          <ChevronRight size={20} strokeWidth={1.75} aria-hidden />
        </Link>
      ) : (
        <span className="size-11" />
      )}
    </nav>
  )
}
