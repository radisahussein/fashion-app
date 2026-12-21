"use server"

import { revalidatePath } from "next/cache"
import { outfitLogSchema } from "@/lib/schemas/outfit-log"
import {
  createOutfitLog,
  updateOutfitLog,
  deleteOutfitLog,
} from "@/lib/db/outfit-logs"
import { photoChange } from "@/lib/db/photos"

const DATE_TAKEN = { error: { worn_date: ["This day already has an outfit. Pick another day, or change that one from the Log."] } }

function parseLog(formData: FormData) {
  return outfitLogSchema.safeParse({
    worn_date: formData.get("worn_date"),
    occasion: formData.get("occasion") || undefined,
    rating: formData.get("rating") ? Number(formData.get("rating")) : undefined,
    notes: formData.get("notes") || undefined,
  })
}

type ParsedLog = NonNullable<ReturnType<typeof parseLog>["data"]>

function logFields(data: ParsedLog) {
  return {
    worn_date: data.worn_date,
    occasion: data.occasion || null,
    rating: data.rating ?? null,
    notes: data.notes || null,
  }
}

export async function createOutfitLogAction(formData: FormData) {
  const parsed = parseLog(formData)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const log = await createOutfitLog(
    { ...logFields(parsed.data), photo_url: null, ...(await photoChange(formData, "outfit-photos")) },
    formData.getAll("item_ids") as string[]
  )
  if (!log) return DATE_TAKEN

  revalidatePath("/outfit-log")
  revalidatePath("/")
  return { success: true, id: log.id }
}

export async function updateOutfitLogAction(id: string, formData: FormData) {
  const parsed = parseLog(formData)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const log = await updateOutfitLog(
    id,
    { ...logFields(parsed.data), ...(await photoChange(formData, "outfit-photos")) },
    formData.getAll("item_ids") as string[]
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
