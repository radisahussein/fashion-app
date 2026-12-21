import { describe, it, expect } from "vitest"
import { buttonVariants } from "@/components/ui/button"

// Links styled as buttons take these classes directly, without the Button component's own merge.
describe("buttonVariants", () => {
  it("gives a secondary link its border instead of the transparent default", () => {
    const classes = buttonVariants({ variant: "secondary" }).split(" ")
    expect(classes).toContain("border-line-strong")
    expect(classes).not.toContain("border-transparent")
  })

  it("lets a caller's padding replace the default", () => {
    const classes = buttonVariants({ variant: "quiet", className: "-mr-3 px-3" }).split(" ")
    expect(classes).toContain("px-3")
    expect(classes).not.toContain("px-4")
  })
})
