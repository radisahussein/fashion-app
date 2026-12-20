import { describe, it, expect } from "vitest"
import { sessionStatus } from "@/lib/laundry/status"

// From the PRD's laundry tracker: ending a session takes stock of what came back, and a session
// shows whether every item returned or some are missing.
describe("sessionStatus", () => {
  const crewTee = "10000000-0000-4000-8000-000000000002"
  const linenShirt = "10000000-0000-4000-8000-000000000004"
  const jeans = "10000000-0000-4000-8000-000000000005"
  const sent = [crewTee, linenShirt, jeans]

  it("is ongoing while nothing has come back", () => {
    expect(sessionStatus(sent, [], false)).toBe("ongoing")
  })

  // Bug: one item back marked the session partial, in red, while the rest were simply not ready.
  it("stays ongoing when some items are back and the session is not ended", () => {
    expect(sessionStatus(sent, [crewTee], false)).toBe("ongoing")
  })

  it("is partial when the session is ended with items still out", () => {
    expect(sessionStatus(sent, [crewTee], true)).toBe("partial")
  })

  it("is completed when every item came back, ended or not", () => {
    expect(sessionStatus(sent, [crewTee, linenShirt, jeans], false)).toBe("completed")
    expect(sessionStatus(sent, [jeans, crewTee, linenShirt], true)).toBe("completed")
  })
})
