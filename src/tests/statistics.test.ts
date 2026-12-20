import { describe, it, expect } from "vitest"
import { countWears, repeatedOutfits, wearsByCategory } from "@/lib/statistics/wear-counts"
import { closet, logs, wornAgainToday } from "./seed-fixture"

const named = (stats: ReturnType<typeof countWears>) => stats.map(({ item, count }) => [item.name, count])

describe("countWears", () => {
  // Bug: least worn listed only items worn at least once, so the never-worn trench coat and
  // boots, the reminders the PRD asks for, were missing.
  it("counts never-worn closet items as 0, at the least-worn end", () => {
    expect(named(countWears(closet, logs).slice(-2))).toEqual([
      ["Black Chelsea boots", 0],
      ["Camel trench coat", 0],
    ])
  })

  it("ranks the most worn item of the seed log first", () => {
    expect(named(countWears(closet, logs).slice(0, 2))).toEqual([
      ["White leather sneakers", 8],
      ["Tan penny loafers", 6],
    ])
  })

  // Bug: deleted (inactive) items still counted, because counting started from the logs.
  it("leaves out worn items that are no longer in the closet", () => {
    const withoutSneakers = closet.filter((item) => item.name !== "White leather sneakers")
    const names = countWears(withoutSneakers, logs).map(({ item }) => item.name)
    expect(names).not.toContain("White leather sneakers")
  })
})

// From the audit of the statistics page: its category bar counted the distinct items worn in each
// category, not how often that category was worn.
describe("wearsByCategory", () => {
  // Shoes: sneakers 8 + loafers 6; accessories: ring 5 + cap 4 + tote 4; and so on over the 55 items worn.
  it("adds up every wear per category, most worn first", () => {
    const stats = wearsByCategory(countWears(closet, logs))
    expect(Object.fromEntries(stats.map(({ category, count }) => [category, count]))).toEqual({
      shoes: 14, accessory: 13, top: 12, bottom: 12, dress: 2, outerwear: 2,
    })
    expect(stats[0].category).toBe("shoes")
  })
})

// From the PRD's statistics page: "most worn outfits", and its pain point of repeating an outfit.
describe("repeatedOutfits", () => {
  it("finds no repeated outfit in the seed log", () => {
    expect(repeatedOutfits(logs)).toEqual([])
  })

  it("counts an outfit worn again, whatever order its items were picked in", () => {
    const [outfit, ...others] = repeatedOutfits([wornAgainToday, ...logs])
    expect([outfit.log.worn_date, outfit.count, others.length]).toEqual(["2026-12-20", 2, 0])
  })

  // Logs made only from a photo have no items, so they are not one outfit worn many times.
  it("leaves out logs without items", () => {
    const photoOnly = logs.slice(0, 2).map((log) => ({ ...log, items: [] }))
    expect(repeatedOutfits([...photoOnly, ...logs.slice(2)])).toEqual([])
  })
})
