import { describe, it, expect } from "vitest"
import { colorInsight, occasionInsight } from "@/lib/statistics/insights"
import { logs } from "./seed-fixture"

// From the PRD's statistics page: "discern underlying statistics regarding the user's outfits. Eg: User
// seems to prefer green in their outfits, as observed by their last 3 outfits".
describe("colorInsight", () => {
  // White is in the tee or the sneakers of five of the last seven outfits; each outfit counts once.
  it("names the color in most of the last 7 outfits", () => {
    expect(colorInsight(logs)).toBe("White was in 5 of your last 7 outfits.")
  })

  it("says nothing from a single outfit", () => {
    expect(colorInsight(logs.slice(0, 1))).toBeUndefined()
  })
})

describe("occasionInsight", () => {
  // Work 4, then casual and campus 3 each: casual was worn more recently, so it wins the tie.
  it("names the two most frequent occasions across all outfits", () => {
    expect(occasionInsight(logs)).toBe("Your most frequent occasions are work (4 of 14 outfits) and casual (3).")
  })

  it("names one occasion when only one was logged", () => {
    const noOccasion = logs.slice(1, 3).map((log) => ({ ...log, occasion: null }))
    expect(occasionInsight([logs[0], ...noOccasion])).toBe("Your most frequent occasion is casual (1 of 3 outfits).")
  })
})
