import { parseISO } from "date-fns"
import type { ClothingItem, OutfitLog } from "@/types"

export interface CalendarColumn {
  date: string
  /** One colour word per garment, in the order the garments were picked. */
  colors: string[]
}

/** A log's colours: each garment's first colour word. */
export function logColors(items: ClothingItem[]): string[] {
  return items.map((item) => item.colors[0]).filter(Boolean)
}

/** The fortnight oldest first, one column per outfit, so the newest day sits at the right. */
export function calendarColumns(logs: Pick<OutfitLog, "worn_date" | "items">[]): CalendarColumn[] {
  return [...logs]
    .sort((a, b) => a.worn_date.localeCompare(b.worn_date))
    .map((log) => ({ date: log.worn_date, colors: logColors(log.items ?? []) }))
}

/** The colour in the most columns, with how many columns carry it; a colour counts once per outfit. */
export function topColor(columns: CalendarColumn[]): { color: string; days: number } | undefined {
  const days = new Map<string, number>()
  for (const column of columns) for (const color of new Set(column.colors)) days.set(color, (days.get(color) ?? 0) + 1)
  const [top] = [...days].sort((a, b) => b[1] - a[1])
  return top && { color: top[0], days: top[1] }
}

/** M, T, W… for a YYYY-MM-DD day, read in UTC so a visitor's time zone never moves it. */
export function weekdayInitial(date: string): string {
  return "SMTWTFS"[parseISO(`${date}T00:00:00Z`).getUTCDay()]
}
