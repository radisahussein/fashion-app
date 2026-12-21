import { capitalize } from "@/lib/utils"
import { occasionLabel } from "@/lib/schemas/outfit-log"
import type { OutfitLog } from "@/types"

type Log = Pick<OutfitLog, "occasion" | "items">

/**
 * How many logs hold each value, most first. Logs come newest first and the sort is stable, so a tie
 * goes to the value worn most recently.
 */
function countLogs(logs: Log[], values: (log: Log) => Iterable<string>): [string, number][] {
  const counts = new Map<string, number>()
  for (const log of logs) {
    for (const value of new Set(values(log))) counts.set(value, (counts.get(value) ?? 0) + 1)
  }
  return [...counts].sort((a, b) => b[1] - a[1])
}

const outfits = (n: number) => `${n} outfit${n === 1 ? "" : "s"}`

/** "White was in 5 of your last 7 outfits.": the color in most of the last `recent` logs. */
export function colorInsight(logs: Log[], recent = 7): string | undefined {
  const recentLogs = logs.slice(0, recent)
  // A single outfit shows no preference.
  if (recentLogs.length < 2) return undefined
  const [top] = countLogs(recentLogs, (log) => (log.items ?? []).flatMap((item) => item.colors))
  if (!top) return undefined
  const [color, count] = top
  return `${capitalize(color)} was in ${count} of your last ${outfits(recentLogs.length)}.`
}

/** "Your most frequent occasions are work (4 of 14 outfits) and casual (3).": the top two occasions. */
export function occasionInsight(logs: Log[]): string | undefined {
  const [first, second] = countLogs(logs, (log) => (log.occasion ? [occasionLabel(log.occasion).toLowerCase()] : []))
  if (!first) return undefined
  const top = `${first[0]} (${first[1]} of ${outfits(logs.length)})`
  return second
    ? `Your most frequent occasions are ${top} and ${second[0]} (${second[1]}).`
    : `Your most frequent occasion is ${top}.`
}

/** The mean rating of the rated logs, to one decimal, or null when none is rated. */
export function averageRating(logs: Pick<OutfitLog, "rating">[]): number | null {
  const ratings = logs.flatMap((log) => (log.rating ? [log.rating] : []))
  if (ratings.length === 0) return null
  return Math.round((ratings.reduce((sum, r) => sum + r, 0) / ratings.length) * 10) / 10
}
