"use server"

import { getClothingItems } from "@/lib/db/clothing"
import { countOutfitLogs, getOutfitLogs } from "@/lib/db/outfit-logs"
import { countWears } from "@/lib/statistics/wear-counts"
import type { Category, CategoryStat, OutfitStats } from "@/types"

export async function getOutfitStats(): Promise<OutfitStats> {
  const [items, logs, totalLogs] = await Promise.all([getClothingItems(), getOutfitLogs(), countOutfitLogs()])
  const wears = countWears(items, logs)
  const worn = wears.filter((stat) => stat.count > 0)

  const categories = new Map<Category, number>()
  for (const { item } of worn) categories.set(item.category, (categories.get(item.category) ?? 0) + 1)
  const categoryBreakdown: CategoryStat[] = [...categories]
    .map(([category, count]) => ({ category, count }))
    .sort((a, b) => b.count - a.count)

  return {
    totalLogs,
    mostWornItems: worn.slice(0, 5),
    leastWornItems: wears.slice(-5).reverse(),
    recentLogs: logs.slice(0, 7),
    categoryBreakdown,
  }
}
