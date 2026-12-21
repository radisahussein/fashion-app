import type { Category, ClothingItem, LookbookRequirements, OutfitLog } from "@/types"

/**
 * The sample closet on the public homepage: the same sixteen garments and fortnight of outfits as
 * supabase/seed.sql, with dates fixed so the page reads the same on every visit. Nothing here comes
 * from a database, and the demos on the page save nothing.
 */

// name, category, colors
const GARMENTS: [string, Category, string[]][] = [
  ["White cotton tee", "top", ["white"]],
  ["Black crew tee", "top", ["black"]],
  ["Breton stripe top", "top", ["navy", "cream"]],
  ["Sage linen shirt", "top", ["green"]],
  ["Straight-leg jeans", "bottom", ["blue"]],
  ["Pleated chinos", "bottom", ["beige"]],
  ["Black wide-leg trousers", "bottom", ["black"]],
  ["Terracotta midi dress", "dress", ["orange"]],
  ["Denim jacket", "outerwear", ["blue"]],
  ["Camel trench coat", "outerwear", ["brown"]],
  ["White leather sneakers", "shoes", ["white"]],
  ["Tan penny loafers", "shoes", ["brown"]],
  ["Black Chelsea boots", "shoes", ["black"]],
  ["Navy cap", "accessory", ["navy"]],
  ["Silver ring", "accessory", ["silver"]],
  ["Canvas tote bag", "accessory", ["cream"]],
]

const USER = "sample"

export const closet: ClothingItem[] = GARMENTS.map(([name, category, colors], i) => ({
  id: `sample-item-${i + 1}`,
  user_id: USER,
  name,
  category,
  colors,
  brand: null,
  size: null,
  date_purchased: null,
  photo_url: `/welcome/garment-${i + 1}.webp`,
  notes: null,
  is_active: true,
  created_at: `2026-01-01T00:00:00Z`,
}))

/** Sample garment n (1 to 16), numbered as in supabase/seed.sql. */
export const garment = (n: number) => closet[n - 1]

// days before today, occasion, rating, garments worn
const OUTFITS: [number, string, number, number[]][] = [
  [14, "campus", 4, [1, 5, 11, 14]],
  [13, "work", 5, [4, 6, 12, 15]],
  [12, "casual", 4, [3, 7, 11, 16]],
  [11, "date", 5, [8, 12, 15]],
  [10, "work", 3, [2, 7, 12, 15]],
  [9, "campus", 4, [4, 5, 11, 14]],
  [8, "travel", 5, [2, 5, 9, 11, 16]],
  [7, "work", 4, [1, 6, 12, 15]],
  [6, "festival", 5, [8, 9, 11, 14]],
  [5, "work", 4, [4, 7, 12]],
  [4, "casual", 3, [2, 5, 11, 16]],
  [3, "formal", 4, [4, 7, 12, 15]],
  [2, "campus", 4, [3, 6, 11, 14]],
  [1, "casual", 4, [1, 7, 11, 16]],
]

/** The sample's today. Fixed, so the fortnight before it never drifts. */
export const SAMPLE_TODAY = "2026-01-15"

function daysBefore(days: number) {
  const day = new Date(`${SAMPLE_TODAY}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() - days)
  return day.toISOString().slice(0, 10)
}

/** The fortnight as the app reads it: newest first. */
export const logs: OutfitLog[] = OUTFITS.map(([ago, occasion, rating, worn], i) => ({
  id: `sample-log-${i + 1}`,
  user_id: USER,
  worn_date: daysBefore(ago),
  photo_url: null,
  occasion,
  rating,
  notes: null,
  created_at: `${daysBefore(ago)}T21:00:00Z`,
  items: worn.map(garment),
})).reverse()

/** The Office smart lookbook's rules from the seed. */
export const OFFICE_SMART: { name: string; requirements: LookbookRequirements } = {
  name: "Office smart",
  requirements: { min_accessories: 1, min_colors: 3, required_categories: ["top", "bottom", "shoes"] },
}

/** The garments in the demo laundry session, still out at the start. */
export const laundrySession = {
  place: "Bubbles Wash & Fold",
  detail: "Dropped off Sat 12 Dec · 2.4 kg",
  items: [garment(2), garment(4), garment(5)],
}
