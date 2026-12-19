import { z } from "zod"

export const OCCASIONS = [
  "casual", "campus", "work", "formal", "festival",
  "gym", "date", "travel", "home", "other",
] as const

export const outfitLogSchema = z.object({
  worn_date: z.string().min(1, "Date is required"),
  // The form sends "" for the None occasion and null for a cleared rating.
  occasion: z.enum(OCCASIONS).or(z.literal("")).optional(),
  rating: z.number().int().min(1).max(5).nullable().optional(),
  notes: z.string().max(500).optional().or(z.literal("")),
})

export type OutfitLogFormValues = z.infer<typeof outfitLogSchema>
