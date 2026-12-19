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
