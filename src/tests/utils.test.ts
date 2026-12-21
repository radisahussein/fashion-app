import { describe, it, expect } from "vitest"
import { capitalize, cn } from "@/lib/utils"

describe("cn", () => {
  it("lets the later of two conflicting classes win", () => {
    expect(cn("px-4 text-label", "px-6")).toBe("text-label px-6")
  })

  // Bug guard: plain tailwind-merge reads text-label as a colour and drops it beside text-ink-2,
  // so a secondary line lost its size.
  it("keeps a text size token beside a text colour token", () => {
    expect(cn("text-label", "text-ink-2")).toBe("text-label text-ink-2")
  })

  it("replaces one text size token with another", () => {
    expect(cn("h-9 px-3 text-label", "text-caption")).toBe("h-9 px-3 text-caption")
  })

  it("drops false conditions", () => {
    expect(cn("rounded-md", false && "ring-2", "bg-sunken")).toBe("rounded-md bg-sunken")
  })
})

describe("capitalize", () => {
  it("capitalises a stored category or occasion word", () => {
    expect(capitalize("accessory")).toBe("Accessory")
    expect(capitalize("navy, cream")).toBe("Navy, cream")
  })
})
