import { describe, it, expect } from "vitest"
import { activeHref, isFormRoute } from "@/lib/nav"

const tabs = ["/", "/closet", "/outfit-log", "/lookbook", "/laundry"]
const sidebar = [...tabs, "/statistics"]

describe("activeHref", () => {
  it("lights Home on the home page", () => {
    expect(activeHref("/", tabs)).toBe("/")
  })

  // The design: Log stays lit on every /outfit-log page, a log's own page and its edit page included.
  it("lights Log under /outfit-log", () => {
    expect(activeHref("/outfit-log", tabs)).toBe("/outfit-log")
    expect(activeHref("/outfit-log/20000000-0000-4000-8000-000000000014", tabs)).toBe("/outfit-log")
    expect(activeHref("/outfit-log/20000000-0000-4000-8000-000000000014/edit", tabs)).toBe("/outfit-log")
  })

  it("counts Statistics as Home in the tab bar, and as itself in the sidebar", () => {
    expect(activeHref("/statistics", tabs)).toBe("/")
    expect(activeHref("/statistics", sidebar)).toBe("/statistics")
  })

  it("matches whole path segments only", () => {
    expect(activeHref("/closet-archive", tabs)).toBe("/")
  })
})

describe("isFormRoute", () => {
  it("is true on new and edit pages", () => {
    expect(isFormRoute("/outfit-log/new")).toBe(true)
    expect(isFormRoute("/closet/10000000-0000-4000-8000-000000000001/edit")).toBe(true)
  })

  it("is false on lists and detail pages", () => {
    expect(isFormRoute("/")).toBe(false)
    expect(isFormRoute("/closet")).toBe(false)
    expect(isFormRoute("/laundry/30000000-0000-4000-8000-000000000002")).toBe(false)
  })
})
