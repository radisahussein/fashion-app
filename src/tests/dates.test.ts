import { afterEach, describe, expect, it, vi } from "vitest"
import { formatDay, groupByWeek, localDay, monthParam, shiftMonth } from "@/lib/dates"
import { logs, TODAY } from "./seed-fixture"

describe("localDay", () => {
  afterEach(() => {
    vi.unstubAllEnvs()
  })

  // Bug: the app took the UTC day, so before 8 AM in UTC+8 the forms defaulted to yesterday
  // and home showed the day before yesterday as yesterday's outfit.
  it("returns the day in the app's time zone, not the UTC day", () => {
    vi.stubEnv("NEXT_PUBLIC_TIME_ZONE", "Asia/Singapore")
    const sevenThirtyAmDec20 = new Date("2026-12-19T23:30:00Z")

    expect(localDay(0, sevenThirtyAmDec20)).toBe("2026-12-20")
    expect(localDay(1, sevenThirtyAmDec20)).toBe("2026-12-19")
  })
})

// From the PRD's outfit log: "Users can view what they wore historically", one month at a time.
describe("outfit history months", () => {
  afterEach(() => {
    vi.useRealTimers()
  })

  it("steps across year ends in both directions", () => {
    expect(shiftMonth("2026-12", 1)).toBe("2027-01")
    expect(shiftMonth("2027-01", -1)).toBe("2026-12")
    expect(shiftMonth("2026-03", -1)).toBe("2026-02")
  })

  it("reads a month from the address, or falls back to this month", () => {
    vi.useFakeTimers({ now: new Date("2026-12-20T02:00:00Z"), toFake: ["Date"] })

    expect(monthParam("2026-11")).toBe("2026-11")
    expect(monthParam(undefined)).toBe("2026-12")
    expect(monthParam("2026-13")).toBe("2026-12")
    expect(monthParam("november")).toBe("2026-12")
  })
})

// The design: every date reads with a month name, never as 12/18/2026.
describe("formatDay", () => {
  it("writes a day short, long, with its year, as a weekday or as a day of the month", () => {
    expect(formatDay("2026-12-18")).toBe("Fri 18 Dec")
    expect(formatDay("2026-12-21", "long")).toBe("Monday 21 December")
    expect(formatDay("2025-05-02", "year")).toBe("2 May 2025")
    expect(formatDay("2026-12-18", "weekday")).toBe("Friday 18")
    expect(formatDay("2026-11-30", "month")).toBe("30 November")
  })
})

// The design audit: a month of outfits reads as weeks, so a person can see how a week went.
describe("groupByWeek", () => {
  it("splits the seed log into Monday-to-Sunday weeks, newest first", () => {
    // Sunday 20 December: 14-19 Dec is this week, 7-13 Dec last week, Sunday 6 Dec the week of Monday 30 November.
    const weeks = groupByWeek(logs, TODAY)

    expect(weeks.map((w) => [w.label, w.days.length])).toEqual([
      ["This week", 6],
      ["Last week", 7],
      ["Week of 30 November", 1],
    ])
    expect(weeks[0].days[0].worn_date).toBe("2026-12-19")
    expect(weeks[2].days[0].worn_date).toBe("2026-12-06")
  })

  it("starts a new week on Monday", () => {
    const monday = "2026-12-21"

    expect(groupByWeek(logs, monday).map((w) => w.label)).toEqual(["Last week", "Week of 7 December", "Week of 30 November"])
  })
})
