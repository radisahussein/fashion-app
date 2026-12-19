import { describe, it, expect } from "vitest"
import { sessionStatus } from "@/lib/laundry/status"

// From the PRD's laundry tracker: a session shows whether every item came back, only some, or none yet.
describe("sessionStatus", () => {
  const crewTee = "10000000-0000-4000-8000-000000000002"
  const linenShirt = "10000000-0000-4000-8000-000000000004"
  const jeans = "10000000-0000-4000-8000-000000000005"
  const sent = [crewTee, linenShirt, jeans]

  it("is ongoing while nothing has come back", () => {
    expect(sessionStatus(sent, [])).toBe("ongoing")
  })

  it("is partial when only some items came back", () => {
    expect(sessionStatus(sent, [crewTee])).toBe("partial")
  })

  it("is completed when every item came back", () => {
    expect(sessionStatus(sent, [crewTee, linenShirt, jeans])).toBe("completed")
  })
})
