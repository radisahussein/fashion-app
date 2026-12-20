import { describe, it, expect } from "vitest"
import { countWears } from "@/lib/statistics/wear-counts"
import { closet, logs } from "./seed-fixture"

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
