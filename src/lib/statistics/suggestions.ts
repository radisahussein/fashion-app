import { differenceInCalendarDays, parseISO } from "date-fns"
import { countWears, outfitKey } from "@/lib/statistics/wear-counts"
import type { ClothingItem, ItemStat, OutfitLog } from "@/types"

type Log = Pick<OutfitLog, "worn_date" | "items">

export interface Reminder {
  item: ClothingItem
  lastWorn: string | null
}

/**
 * What home suggests from the closet and the log (newest first): a past outfit to wear again, items
 * by how long ago each was last worn, and an item worn a lot in the last `recent` logs. Items at the
 * laundry are never suggested.
 */
export function suggest(closet: ClothingItem[], logs: OutfitLog[], atLaundry: Set<string>, recent = 7) {
  const available = closet.filter((item) => !atLaundry.has(item.id))
  return {
    wearAgain: outfitToWearAgain(logs, new Set(available.map((item) => item.id)), recent),
    reminders: leastRecentlyWorn(available, logs),
    wornALot: wornALot(closet, logs.slice(0, recent), recent),
  }
}

/** Items by the day each was last worn: never worn first, then the longest unworn. */
function leastRecentlyWorn(items: ClothingItem[], logs: Log[]): Reminder[] {
  const lastWorn = new Map<string, string>()
  for (const log of logs) {
    for (const { id } of log.items ?? []) {
      if (log.worn_date > (lastWorn.get(id) ?? "")) lastWorn.set(id, log.worn_date)
    }
  }
  return items
    .map((item) => ({ item, lastWorn: lastWorn.get(item.id) ?? null }))
    .sort((a, b) => (a.lastWorn ?? "").localeCompare(b.lastWorn ?? ""))
}

/** "Never worn", "Today", "Yesterday" or "6 days ago", counted from `today` (YYYY-MM-DD). */
export function lastWornLabel(lastWorn: string | null, today: string): string {
  if (!lastWorn) return "Never worn"
  const days = differenceInCalendarDays(parseISO(today), parseISO(lastWorn))
  if (days === 0) return "Today"
  return days === 1 ? "Yesterday" : `${days} days ago`
}

/**
 * The item in more than half of the last `recent` logs, if one is, with how many logs were read. Half
 * of the window, not of the logs so far, so a first log or two never makes an item worn "a lot".
 */
function wornALot(items: ClothingItem[], recentLogs: Log[], recent: number): (ItemStat & { of: number }) | undefined {
  const [top] = countWears(items, recentLogs)
  return top && top.count > recent / 2 ? { ...top, of: recentLogs.length } : undefined
}

/**
 * The best rated, then the longest ago, of the logs past the newest `recent` whose items are all
 * available and that were not worn again within those recent logs.
 */
function outfitToWearAgain(logs: OutfitLog[], available: Set<string>, recent: number): OutfitLog | undefined {
  const wornLately = new Set(logs.slice(0, recent).map(outfitKey))
  return logs
    .slice(recent)
    .filter((log) => log.items?.length && log.items.every((item) => available.has(item.id)))
    .filter((log) => !wornLately.has(outfitKey(log)))
    .sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0) || a.worn_date.localeCompare(b.worn_date))[0]
}
