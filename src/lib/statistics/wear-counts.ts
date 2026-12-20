import type { ClothingItem, ItemStat, OutfitLog } from "@/types"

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

/** Names an outfit by its set of items, whatever order they were picked in. */
export const outfitKey = (log: Pick<OutfitLog, "items">) => (log.items ?? []).map((item) => item.id).sort().join()
