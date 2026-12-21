import { parseISO } from "date-fns"
import type { ClothingItem, OutfitLog } from "@/types"

export interface CalendarColumn {
  date: string
  /** One color word per garment, in the order the garments were picked. */
  colors: string[]
}

/** A log's colors: each garment's first color word. */
export function logColors(items: ClothingItem[]): string[] {
  return items.map((item) => item.colors[0]).filter(Boolean)
}

/** The fortnight oldest first, one column per outfit, so the newest day sits at the right. */
export function calendarColumns(logs: Pick<OutfitLog, "worn_date" | "items">[]): CalendarColumn[] {
  return [...logs]
    .sort((a, b) => a.worn_date.localeCompare(b.worn_date))
    .map((log) => ({ date: log.worn_date, colors: logColors(log.items ?? []) }))
}

/** M, T, W… for a YYYY-MM-DD day, read in UTC so a visitor's time zone never moves it. */
export function weekdayInitial(date: string): string {
  return "SMTWTFS"[parseISO(`${date}T00:00:00Z`).getUTCDay()]
}
