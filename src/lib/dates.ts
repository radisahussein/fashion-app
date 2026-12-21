import { format, parseISO } from "date-fns"

/**
 * The calendar day `daysAgo` days before `now`, as YYYY-MM-DD, in NEXT_PUBLIC_TIME_ZONE
 * (an IANA zone such as Asia/Singapore) or else the runtime's own zone. Servers such as
 * Vercel run in UTC, so the zone has to be named for "today" to match the person's day.
 */
export function localDay(daysAgo = 0, now = new Date()): string {
  const timeZone = process.env.NEXT_PUBLIC_TIME_ZONE || undefined
  const day = new Date(new Intl.DateTimeFormat("en-CA", { timeZone }).format(now)) // parsed as UTC midnight
  day.setUTCDate(day.getUTCDate() - daysAgo)
  return day.toISOString().slice(0, 10)
}

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/

/** The YYYY-MM month a search param names, or the current month when it is missing or malformed. */
export function monthParam(param: string | undefined): string {
  return param && MONTH.test(param) ? param : localDay().slice(0, 7)
}

/** The YYYY-MM month `offset` months away from `month`. */
export function shiftMonth(month: string, offset: number): string {
  const day = new Date(`${month}-01T00:00:00Z`)
  day.setUTCMonth(day.getUTCMonth() + offset)
  return day.toISOString().slice(0, 7)
}

const DAY_FORMATS = { short: "EEE d MMM", long: "EEEE d MMMM", year: "d MMM yyyy" }

/** A YYYY-MM-DD day in words: "Fri 18 Dec", "Friday 18 December" or "18 Dec 2026". */
export function formatDay(day: string, style: keyof typeof DAY_FORMATS = "short"): string {
  return format(parseISO(day), DAY_FORMATS[style])
}
