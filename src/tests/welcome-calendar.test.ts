import { describe, it, expect } from "vitest"
import { colorInsight } from "@/lib/statistics/insights"
import { calendarColumns, weekdayInitial } from "@/lib/welcome/calendar"
import { logs } from "@/lib/welcome/sample"

// The homepage chart draws the sample fortnight, one column per outfit.
describe("the homepage's sample fortnight", () => {
  const columns = calendarColumns(logs)

  it("runs oldest to newest across fourteen days", () => {
    expect(columns).toHaveLength(14)
    expect(columns[0].date < columns[13].date).toBe(true)
    // The newest sample outfit: tee, trousers, sneakers, tote.
    expect(columns[13].colors).toEqual(["white", "black", "white", "cream"])
  })

  it("names the color in the most outfits with the app's own insight", () => {
    expect(colorInsight(logs, 14)).toBe("White was in 9 of your last 14 outfits.")
  })

  it("names the weekday of a day", () => {
    expect(weekdayInitial("2026-01-15")).toBe("T")
    expect(weekdayInitial("2026-01-17")).toBe("S")
  })
})
