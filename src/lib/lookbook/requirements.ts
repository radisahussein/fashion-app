import type { Category, ClothingItem, LookbookRequirements } from "@/types"

export interface RuleResult {
  label: string
  /** How far a counted rule got: "1 of 2" while short, "4" once met. */
  count?: string
  met: boolean
}

const NAMED: Record<Category, string> = {
  top: "a top",
  bottom: "a bottom",
  shoes: "shoes",
  accessory: "an accessory",
  outerwear: "outerwear",
  dress: "a dress",
}

/** Every rule a lookbook sets, met or not, for an outfit of `items`. A rule set to 0 asks nothing and is left out. */
export function checkRules(items: ClothingItem[], requirements: LookbookRequirements): RuleResult[] {
  const present = new Set(items.map((i) => i.category))
  const results: RuleResult[] = (requirements.required_categories ?? []).map((category) => ({
    label: `Includes ${NAMED[category]}`,
    met: present.has(category),
  }))

  const counted = (label: string, have: number, need: number) =>
    results.push({ label, count: have >= need ? String(have) : `${have} of ${need}`, met: have >= need })

  const { min_accessories: accessories, min_colors: colors } = requirements
  if (accessories)
    counted(
      `At least ${accessories} ${accessories === 1 ? "accessory" : "accessories"}`,
      items.filter((i) => i.category === "accessory").length,
      accessories
    )
  if (colors)
    counted(`At least ${colors} ${colors === 1 ? "color" : "colors"}`, new Set(items.flatMap((i) => i.colors)).size, colors)

  return results
}
