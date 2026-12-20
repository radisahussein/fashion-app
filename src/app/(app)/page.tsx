import Link from "next/link"
import Image from "next/image"
import { BarChart2, LogOut, Star } from "lucide-react"
import { signOutAction } from "@/app/actions/auth"
import { getOutfitLogs } from "@/lib/db/outfit-logs"
import { getClothingItems } from "@/lib/db/clothing"
import { getActiveSessionItemIds, getLaundrySessions } from "@/lib/db/laundry"
import { format, parseISO } from "date-fns"
import { localDay } from "@/lib/dates"
import { lastWornLabel, suggest } from "@/lib/statistics/suggestions"
import { Section } from "@/components/layout/section"
import type { OutfitLog } from "@/types"

export default async function HomePage() {
  const [logs, allItems, laundrySessions, atLaundry] = await Promise.all([
    getOutfitLogs(),
    getClothingItems(),
    getLaundrySessions(),
    getActiveSessionItemIds(),
  ])
  const openLaundry = laundrySessions.filter((s) => s.status !== "completed")

  const today = localDay()
  const loggedThisMonth = logs.filter((l) => l.worn_date >= `${today.slice(0, 7)}-01`).length
  const yesterdayLog = logs.find((l) => l.worn_date === localDay(1))
  const { wearAgain, reminders, wornALot } = suggest(allItems, logs, atLaundry)

  return (
    <main className="px-4 pt-6 pb-6 space-y-5">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Wardrobe</h1>
          <p className="text-sm text-muted-foreground">{format(parseISO(today), "EEEE, MMMM d")}</p>
        </div>
        <div className="flex items-center gap-4 text-muted-foreground">
          <Link href="/statistics" aria-label="Statistics">
            <BarChart2 size={18} strokeWidth={1.5} />
          </Link>
          <form action={signOutAction}>
            <button type="submit" aria-label="Sign out" className="flex">
              <LogOut size={18} strokeWidth={1.5} />
            </button>
          </form>
        </div>
      </div>

      <Section title="Yesterday's outfit" href={yesterdayLog ? `/outfit-log/${yesterdayLog.id}` : "/outfit-log/new"}>
        {yesterdayLog ? (
          <OutfitSummary log={yesterdayLog} caption={yesterdayLog.occasion} />
        ) : (
          <p className="text-sm text-muted-foreground">Nothing logged yet</p>
        )}
      </Section>

      {wearAgain && (
        <Section title="Wear again" href={`/outfit-log/${wearAgain.id}`}>
          <OutfitSummary
            log={wearAgain}
            caption={[wearAgain.occasion, format(parseISO(wearAgain.worn_date), "EEE, MMM d")].filter(Boolean).join(" · ")}
          />
        </Section>
      )}

      {/* Outfit streak */}
      <div className="rounded-2xl bg-card border border-border p-4 shadow-[0_2px_12px_rgba(45,38,38,0.06)]">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground mb-1">Logged</p>
        <p className="text-2xl font-semibold">{loggedThisMonth} <span className="text-base font-normal text-muted-foreground">outfits this month</span></p>
      </div>

      {/* Laundry widget */}
      {openLaundry.length > 0 && (
        <Section title="In laundry" href="/laundry">
          {openLaundry.map((s) => {
            const out = s.items?.filter((i) => !i.returned).length ?? 0
            return (
              <div key={s.id} className="flex justify-between items-center text-sm">
                <span className="font-medium truncate">{s.location_name}</span>
                <span className="text-muted-foreground shrink-0 ml-2">{out} still out</span>
              </div>
            )
          })}
        </Section>
      )}

      {reminders.length > 0 && (
        <Section title="Haven't worn recently" href="/closet">
          <div className="flex gap-2 overflow-x-auto pb-1">
            {reminders.slice(0, 3).map(({ item, lastWorn }) => (
              <Link key={item.id} href={`/closet/${item.id}`} className="shrink-0">
                <div className="w-16 h-20 rounded-xl bg-muted overflow-hidden relative">
                  {item.photo_url ? (
                    <Image src={item.photo_url} alt={item.name} fill className="object-cover" sizes="64px" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <span className="text-lg text-muted-foreground/30">{item.category.charAt(0).toUpperCase()}</span>
                    </div>
                  )}
                </div>
                <p className="text-[10px] font-medium mt-1 w-16 truncate">{item.name}</p>
                <p className="text-[10px] text-muted-foreground w-16 truncate">{lastWornLabel(lastWorn, today)}</p>
              </Link>
            ))}
          </div>
        </Section>
      )}

      {wornALot && (
        <Section title="Worn a lot lately">
          <Link href={`/closet/${wornALot.item.id}`} className="block text-sm">
            <span className="font-medium">{wornALot.item.name}</span>
            <span className="text-muted-foreground">, in {wornALot.count} of your last {wornALot.of} outfits</span>
          </Link>
        </Section>
      )}
    </main>
  )
}

function OutfitSummary({ log, caption }: { log: OutfitLog; caption: string | null }) {
  return (
    <div className="flex items-center gap-3">
      <div className="w-14 h-16 rounded-xl bg-muted overflow-hidden relative shrink-0">
        {log.photo_url && (
          <Image src={log.photo_url} alt={`Outfit of ${format(parseISO(log.worn_date), "MMMM d")}`} fill className="object-cover" sizes="56px" />
        )}
      </div>
      <div className="flex-1 min-w-0">
        {caption && <p className="text-xs text-muted-foreground capitalize mb-0.5">{caption}</p>}
        {(log.items?.length ?? 0) > 0 && (
          <p className="text-sm truncate">{log.items!.map((i) => i.name).join(", ")}</p>
        )}
        {log.rating && (
          <div className="flex items-center gap-0.5 mt-1">
            <Star size={12} className="fill-primary text-primary" />
            <span className="text-xs text-muted-foreground">{log.rating}/5</span>
          </div>
        )}
      </div>
    </div>
  )
}
