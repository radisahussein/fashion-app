import { describe, it, expect } from "vitest"
import { countWears } from "@/lib/statistics/wear-counts"
import type { Category, ClothingItem } from "@/types"

// The demo wardrobe and outfit log from supabase/seed.sql.
const closet: [string, Category][] = [
  ["White cotton tee", "top"], ["Black crew tee", "top"], ["Breton stripe top", "top"],
  ["Sage linen shirt", "top"], ["Straight-leg jeans", "bottom"], ["Pleated chinos", "bottom"],
  ["Black wide-leg trousers", "bottom"], ["Terracotta midi dress", "dress"], ["Denim jacket", "outerwear"],
  ["Camel trench coat", "outerwear"], ["White leather sneakers", "shoes"], ["Tan penny loafers", "shoes"],
  ["Black Chelsea boots", "shoes"], ["Navy cap", "accessory"], ["Silver ring", "accessory"],
  ["Canvas tote bag", "accessory"],
]
const items: ClothingItem[] = closet.map(([name, category], i) => ({
  id: `10000000-0000-4000-8000-${String(i + 1).padStart(12, "0")}`,
  user_id: "00000000-0000-4000-8000-000000000001",
  name,
  category,
  colors: [],
  brand: null,
  size: null,
  date_purchased: null,
  photo_url: null,
  notes: null,
  is_active: true,
  created_at: "2026-01-01T00:00:00Z",
}))
const outfits = [
  [1, 5, 11, 14], [4, 6, 12, 15], [3, 7, 11, 16], [8, 12, 15], [2, 7, 12, 15], [4, 5, 11, 14], [2, 5, 9, 11, 16],
  [1, 6, 12, 15], [8, 9, 11, 14], [4, 7, 12], [2, 5, 11, 16], [4, 7, 12, 15], [3, 6, 11, 14], [1, 7, 11, 16],
]
const logs = outfits.map((worn) => ({ items: worn.map((n) => items[n - 1]) }))

const named = (stats: ReturnType<typeof countWears>) => stats.map(({ item, count }) => [item.name, count])

describe("countWears", () => {
  // Bug: least worn listed only items worn at least once, so the never-worn trench coat and
  // boots, the reminders the PRD asks for, were missing.
  it("counts never-worn closet items as 0, at the least-worn end", () => {
    expect(named(countWears(items, logs).slice(-2))).toEqual([
      ["Camel trench coat", 0],
      ["Black Chelsea boots", 0],
    ])
  })

  it("ranks the most worn item of the seed log first", () => {
    expect(named(countWears(items, logs).slice(0, 2))).toEqual([
      ["White leather sneakers", 8],
      ["Tan penny loafers", 6],
    ])
  })

  // Bug: deleted (inactive) items still counted, because counting started from the logs.
  it("leaves out worn items that are no longer in the closet", () => {
    const withoutSneakers = items.filter((item) => item.name !== "White leather sneakers")
    const names = countWears(withoutSneakers, logs).map(({ item }) => item.name)
    expect(names).not.toContain("White leather sneakers")
  })
})
