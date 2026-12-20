import type { Category, CategoryStat, ClothingItem, ItemStat, OutfitLog, OutfitStat } from "@/types"

/**
 * Wears per closet item across the logs, most worn first. Every item starts at 0, so items never
 * worn are counted too, and worn items no longer in the closet are left out.
 */
export function countWears(items: ClothingItem[], logs: Pick<OutfitLog, "items">[]): ItemStat[] {
  const stats = new Map(items.map((item) => [item.id, { item, count: 0 }]))
  for (const worn of logs.flatMap((log) => log.items ?? [])) {
    const stat = stats.get(worn.id)
    if (stat) stat.count++
  }
  return [...stats.values()].sort((a, b) => b.count - a.count)
}

/** Wears per category, most worn first: a tee worn three times counts three. */
export function wearsByCategory(wears: ItemStat[]): CategoryStat[] {
  const totals = new Map<Category, number>()
  for (const { item, count } of wears) {
    if (count) totals.set(item.category, (totals.get(item.category) ?? 0) + count)
  }
  return [...totals].map(([category, count]) => ({ category, count })).sort((a, b) => b.count - a.count)
}

/** Names an outfit by its set of items, whatever order they were picked in. */
export const outfitKey = (log: Pick<OutfitLog, "items">) => (log.items ?? []).map((item) => item.id).sort().join()

/** Item sets worn more than once, most worn first, each with its newest log (logs come newest first). */
export function repeatedOutfits(logs: OutfitLog[]): OutfitStat[] {
  const outfits = new Map<string, OutfitStat>()
  // A photo-only log has no items to compare, so it repeats nothing.
  for (const log of logs.filter((log) => log.items?.length)) {
    const key = outfitKey(log)
    const outfit = outfits.get(key)
    if (outfit) outfit.count++
    else outfits.set(key, { log, count: 1 })
  }
  return [...outfits.values()].filter(({ count }) => count > 1).sort((a, b) => b.count - a.count)
}
