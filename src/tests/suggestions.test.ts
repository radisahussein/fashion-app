import { describe, it, expect } from "vitest"
import { lastWornLabel, suggest } from "@/lib/statistics/suggestions"
import { TODAY, atLaundry, closet, logs, wornAgainToday } from "./seed-fixture"

// From the PRD's home page: "suggestions for today's outfit, reminders of least worn items", and its
// success criteria: remind me of what I've worn too much or haven't been wearing recently.
describe("suggest", () => {
  const { wearAgain, reminders, wornALot } = suggest(closet, logs, atLaundry)

  // Bug: home showed the newest-added items missing from the last 14 logs, items at the laundry included.
  it("reminds of available items by last wear, never worn first", () => {
    expect(reminders.slice(0, 4).map(({ item, lastWorn }) => [item.name, lastWorn])).toEqual([
      ["Black Chelsea boots", null],
      ["Camel trench coat", null],
      ["Terracotta midi dress", "2026-12-14"],
      ["Denim jacket", "2026-12-14"],
    ])
    const names = reminders.map(({ item }) => item.name)
    expect(names).toHaveLength(13)
    expect(names).not.toContain("Sage linen shirt")
  })

  it("names an item worn in more than half of the last 7 outfits", () => {
    expect(wornALot && [wornALot.item.name, wornALot.count, wornALot.of]).toEqual(["White leather sneakers", 4, 7])
  })

  it("names no item worn a lot from only three logs", () => {
    expect(suggest(closet, logs.slice(0, 3), atLaundry).wornALot).toBeUndefined()
  })

  it("suggests the best-rated older outfit whose items are all available", () => {
    expect(wearAgain?.worn_date).toBe("2026-12-09")
    expect(wearAgain?.items?.map((item) => item.name)).toEqual(["Terracotta midi dress", "Tan penny loafers", "Silver ring"])
  })

  it("prefers the outfit worn longest ago when ratings tie", () => {
    expect(suggest(closet, logs, new Set()).wearAgain?.worn_date).toBe("2026-12-07")
  })

  // Once the suggested outfit is worn again it is no longer one to wear again; the next best older one is.
  it("does not suggest an outfit worn again lately", () => {
    expect(suggest(closet, [wornAgainToday, ...logs], atLaundry).wearAgain?.worn_date).toBe("2026-12-08")
  })
})

describe("lastWornLabel", () => {
  it("says how long ago an item was worn", () => {
    expect(lastWornLabel(null, TODAY)).toBe("Never worn")
    expect(lastWornLabel("2026-12-20", TODAY)).toBe("Today")
    expect(lastWornLabel("2026-12-19", TODAY)).toBe("Yesterday")
    expect(lastWornLabel("2026-12-14", TODAY)).toBe("6 days ago")
  })
})
