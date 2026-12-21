import { describe, it, expect } from "vitest"
import { checkRules } from "@/lib/lookbook/requirements"
import { item } from "./seed-fixture"

// From the PRD's lookbook: "Users can create requirements on things they need in an outfit
// (eg: need at least 1 accessories, need at least 3 different colors ...)". The lookbook page,
// its form and the log form list every rule with whether the outfit meets it.

const officeSmart = [4, 6, 12, 15].map(item) // linen shirt, chinos, loafers, silver ring
const weekendInTheCity = [3, 5, 9, 11, 14].map(item) // stripe top, jeans, denim jacket, sneakers, navy cap
const allBlack = [2, 7, 13].map(item) // crew tee, wide-leg trousers, Chelsea boots

describe("checkRules", () => {
  it("lists nothing when the lookbook sets no rules", () => {
    expect(checkRules(officeSmart, {})).toEqual([])
  })

  it("meets an accessory rule with enough accessories, naming one accessory in the singular", () => {
    expect(checkRules(officeSmart, { min_accessories: 1 })).toEqual([
      { label: "At least 1 accessory", count: "1", met: true },
    ])
  })

  it("misses an accessory rule and says how far the outfit got", () => {
    expect(checkRules(weekendInTheCity, { min_accessories: 2 })).toEqual([
      { label: "At least 2 accessories", count: "1 of 2", met: false },
    ])
  })

  it("names more than one accessory in the plural, even with nothing picked", () => {
    expect(checkRules([], { min_accessories: 3 })).toEqual([
      { label: "At least 3 accessories", count: "0 of 3", met: false },
    ])
  })

  it("counts each color once across the outfit", () => {
    // navy and cream, blue, blue, white, navy: four colors
    expect(checkRules(weekendInTheCity, { min_colors: 4 })).toEqual([
      { label: "At least 4 colors", count: "4", met: true },
    ])
  })

  it("misses a color rule when every piece shares one color", () => {
    expect(checkRules(allBlack, { min_colors: 2 })).toEqual([{ label: "At least 2 colors", count: "1 of 2", met: false }])
  })

  it("meets required categories when each is in the outfit", () => {
    expect(checkRules(officeSmart, { required_categories: ["top", "bottom", "shoes"] })).toEqual([
      { label: "Includes a top", met: true },
      { label: "Includes a bottom", met: true },
      { label: "Includes shoes", met: true },
    ])
  })

  it("marks each missing category on its own", () => {
    expect(checkRules([item(1)], { required_categories: ["top", "bottom", "shoes"] })).toEqual([
      { label: "Includes a top", met: true },
      { label: "Includes a bottom", met: false },
      { label: "Includes shoes", met: false },
    ])
  })

  it("checks the demo lookbooks' own rules: the weekend one misses its accessory rule", () => {
    expect(checkRules(officeSmart, { min_accessories: 1, min_colors: 3, required_categories: ["top", "bottom", "shoes"] })).toEqual([
      { label: "Includes a top", met: true },
      { label: "Includes a bottom", met: true },
      { label: "Includes shoes", met: true },
      { label: "At least 1 accessory", count: "1", met: true },
      { label: "At least 3 colors", count: "4", met: true },
    ])
    expect(checkRules(weekendInTheCity, { min_accessories: 2, min_colors: 4 }).map((r) => r.met)).toEqual([false, true])
  })

  it("leaves out a rule set to 0, which asks for nothing", () => {
    expect(checkRules([], { min_accessories: 0, min_colors: 0, required_categories: [] })).toEqual([])
  })
})
