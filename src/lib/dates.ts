import { format, parseISO, startOfWeek, subWeeks } from "date-fns"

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

const DAY_FORMATS = { short: "EEE d MMM", long: "EEEE d MMMM", year: "d MMM yyyy", weekday: "EEEE d", month: "d MMMM" }

/** A YYYY-MM-DD day in words: "Fri 18 Dec", "Friday 18 December", "18 Dec 2026", "Friday 18" or "18 December". */
export function formatDay(day: string, style: keyof typeof DAY_FORMATS = "short"): string {
  return format(parseISO(day), DAY_FORMATS[style])
}

const weekOf = (day: Date) => format(startOfWeek(day, { weekStartsOn: 1 }), "yyyy-MM-dd")

/**
 * Days split into the Monday-to-Sunday weeks they fall in, keeping their order: "This week", "Last week",
 * then "Week of 30 November" named by the week's Monday.
 */
export function groupByWeek<T extends { worn_date: string }>(days: T[], today = localDay()) {
  const thisWeek = weekOf(parseISO(today))
  const lastWeek = weekOf(subWeeks(parseISO(today), 1))
  const groups: { label: string; days: T[] }[] = []
  for (const day of days) {
    const week = weekOf(parseISO(day.worn_date))
    const label = week === thisWeek ? "This week" : week === lastWeek ? "Last week" : `Week of ${formatDay(week, "month")}`
    const last = groups.at(-1)
    if (last?.label === label) last.days.push(day)
    else groups.push({ label, days: [day] })
  }
  return groups
}
