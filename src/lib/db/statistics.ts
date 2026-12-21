import { getClothingItems } from "@/lib/db/clothing"
import { getOutfitLogs } from "@/lib/db/outfit-logs"
import { averageRating, colorInsight, occasionInsight } from "@/lib/statistics/insights"
import { countWears, repeatedOutfits, wearsByCategory } from "@/lib/statistics/wear-counts"
import type { OutfitStats } from "@/types"

export async function getOutfitStats(): Promise<OutfitStats> {
  const [items, logs] = await Promise.all([getClothingItems(), getOutfitLogs()])
  const wears = countWears(items, logs)

  return {
    totalLogs: logs.length,
    averageRating: averageRating(logs),
    insights: [colorInsight(logs), occasionInsight(logs)].filter((line) => line !== undefined),
    mostWornItems: wears.filter((stat) => stat.count > 0).slice(0, 5),
    leastWornItems: wears.slice(-5).reverse(),
    mostWornOutfits: repeatedOutfits(logs).slice(0, 5),
    categoryBreakdown: wearsByCategory(wears),
  }
}
