import { afterEach, describe, expect, it, vi } from "vitest"
import { localDay } from "@/lib/dates"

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
