"use server"

import { revalidatePath } from "next/cache"
import { outfitLogSchema } from "@/lib/schemas/outfit-log"
import {
  createOutfitLog,
  updateOutfitLog,
  deleteOutfitLog,
} from "@/lib/db/outfit-logs"
import { photoChange } from "@/lib/db/photos"

const DATE_TAKEN = { error: { worn_date: ["You already logged an outfit for this date"] } }

export async function createOutfitLogAction(formData: FormData) {
  const itemIds = formData.getAll("item_ids") as string[]

  const raw = {
    worn_date: formData.get("worn_date"),
    occasion: formData.get("occasion") || undefined,
    rating: formData.get("rating") ? Number(formData.get("rating")) : undefined,
    notes: formData.get("notes") || undefined,
  }

  const parsed = outfitLogSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const log = await createOutfitLog(
    {
      worn_date: parsed.data.worn_date,
      occasion: parsed.data.occasion || null,
      rating: parsed.data.rating ?? null,
      notes: parsed.data.notes || null,
      photo_url: null,
      ...(await photoChange(formData, "outfit-photos")),
    },
    itemIds
  )
  if (!log) return DATE_TAKEN

  revalidatePath("/outfit-log")
  revalidatePath("/")
  return { success: true, id: log.id }
}

export async function updateOutfitLogAction(id: string, formData: FormData) {
  const itemIds = formData.getAll("item_ids") as string[]

  const raw = {
    worn_date: formData.get("worn_date"),
    occasion: formData.get("occasion") || undefined,
    rating: formData.get("rating") ? Number(formData.get("rating")) : undefined,
    notes: formData.get("notes") || undefined,
  }

  const parsed = outfitLogSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const log = await updateOutfitLog(
    id,
    {
      worn_date: parsed.data.worn_date,
      occasion: parsed.data.occasion || null,
      rating: parsed.data.rating ?? null,
      notes: parsed.data.notes || null,
      ...(await photoChange(formData, "outfit-photos")),
    },
    itemIds
  )
  if (!log) return DATE_TAKEN

  revalidatePath("/outfit-log")
  revalidatePath("/")
  return { success: true }
}

export async function deleteOutfitLogAction(id: string) {
  await deleteOutfitLog(id)
  revalidatePath("/outfit-log")
  revalidatePath("/")
  return { success: true }
}
