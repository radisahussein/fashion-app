import { z } from "zod"
import { capitalize } from "@/lib/utils"

export const OCCASIONS = [
  "casual", "campus", "work", "formal", "festival",
  "gym", "date", "travel", "home", "other",
] as const

/** How an occasion reads. "Date" alone reads as the log's date, so that one is "Date night". */
export const occasionLabel = (occasion: string) => (occasion === "date" ? "Date night" : capitalize(occasion))

export const outfitLogSchema = z.object({
  worn_date: z.string().min(1, "Date is required"),
  // The form sends "" for the None occasion and null for a cleared rating.
  occasion: z.enum(OCCASIONS).or(z.literal("")).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(500).optional().or(z.literal("")),
})

export type OutfitLogFormValues = z.infer<typeof outfitLogSchema>
