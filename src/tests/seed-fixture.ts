import type { Category, ClothingItem, OutfitLog } from "@/types"

// The demo wardrobe from supabase/seed.sql, as the app reads it on 2026-12-20.

export const TODAY = "2026-12-20"

const daysBefore = (days: number) => {
  const day = new Date(`${TODAY}T00:00:00Z`)
  day.setUTCDate(day.getUTCDate() - days)
  return day.toISOString().slice(0, 10)
}

const demoId = (kind: number, n: number) => `${kind}0000000-0000-4000-8000-${String(n).padStart(12, "0")}`

// name, category, colors, days since it was added
const wardrobe: [string, Category, string[], number][] = [
  ["White cotton tee", "top", ["white"], 300],
  ["Black crew tee", "top", ["black"], 299],
  ["Breton stripe top", "top", ["navy", "cream"], 282],
  ["Sage linen shirt", "top", ["green"], 251],
  ["Straight-leg jeans", "bottom", ["blue"], 290],
  ["Pleated chinos", "bottom", ["beige"], 250],
  ["Black wide-leg trousers", "bottom", ["black"], 90],
  ["Terracotta midi dress", "dress", ["orange"], 150],
  ["Denim jacket", "outerwear", ["blue"], 310],
  ["Camel trench coat", "outerwear", ["brown"], 45],
  ["White leather sneakers", "shoes", ["white"], 305],
  ["Tan penny loafers", "shoes", ["brown"], 280],
  ["Black Chelsea boots", "shoes", ["black"], 30],
  ["Navy cap", "accessory", ["navy"], 200],
  ["Silver ring", "accessory", ["silver"], 240],
  ["Canvas tote bag", "accessory", ["cream"], 180],
]

const items: ClothingItem[] = wardrobe.map(([name, category, colors, added], i) => ({
  id: demoId(1, i + 1),
  user_id: demoId(0, 1),
  name,
  category,
  colors,
  brand: null,
  size: null,
  date_purchased: null,
  photo_url: null,
  notes: null,
  is_active: true,
  created_at: `${daysBefore(added)}T00:00:00Z`,
}))

/** Seed item n (1-16), by its number in seed.sql. */
export const item = (n: number) => items[n - 1]

/** The closet as getClothingItems returns it: newest added first. */
export const closet = [...items].sort((a, b) => b.created_at.localeCompare(a.created_at))

// days ago, occasion, rating, items worn
const outfits: [number, string, number, number[]][] = [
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

/** The outfit log as getOutfitLogs returns it: newest first, ending yesterday. */
export const logs: OutfitLog[] = outfits
  .map(([ago, occasion, rating, worn], i) => ({
    id: demoId(2, i + 1),
    user_id: demoId(0, 1),
    worn_date: daysBefore(ago),
    photo_url: null,
    occasion,
    rating,
    notes: null,
    created_at: `${daysBefore(ago)}T21:00:00Z`,
    items: worn.map(item),
  }))
  .reverse()

/** The items still out at Bubbles Wash & Fold. */
export const atLaundry = new Set([2, 4, 5].map((n) => item(n).id))

/** Today's log after taking home's suggestion: the date-night outfit of 2026-12-09 again, picked in another order. */
export const wornAgainToday: OutfitLog = {
  id: demoId(2, 15),
  user_id: demoId(0, 1),
  worn_date: TODAY,
  photo_url: null,
  occasion: "date",
  rating: 5,
  notes: null,
  created_at: `${TODAY}T21:00:00Z`,
  items: [15, 12, 8].map(item),
}
