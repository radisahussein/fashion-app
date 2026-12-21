import { describe, it, expect } from "vitest"
import { calendarColumns, topColor, weekdayInitial } from "@/lib/welcome/calendar"
import { logs } from "@/lib/welcome/sample"

// Intent: SCR-91's homepage chart reads "White was in 9 of 14 outfits" from the sample fortnight.
describe("the homepage's sample fortnight", () => {
  const columns = calendarColumns(logs)

  it("runs oldest to newest across fourteen days", () => {
    expect(columns).toHaveLength(14)
    expect(columns[0].date < columns[13].date).toBe(true)
    // The newest sample outfit: tee, trousers, sneakers, tote.
    expect(columns[13].colors).toEqual(["white", "black", "white", "cream"])
  })

  it("names the colour in the most outfits", () => {
    expect(topColor(columns)).toEqual({ color: "white", days: 9 })
  })

  it("reads weekdays in UTC", () => {
    expect(weekdayInitial("2026-01-15")).toBe("T")
    expect(weekdayInitial("2026-01-17")).toBe("S")
  })
})
