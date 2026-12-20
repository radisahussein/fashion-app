"use server"

import { revalidatePath } from "next/cache"
import { clothingItemSchema } from "@/lib/schemas/clothing"
import {
  createClothingItem,
  updateClothingItem,
  deleteClothingItem,
} from "@/lib/db/clothing"
import { photoChange } from "@/lib/db/photos"

function parseItem(formData: FormData) {
  return clothingItemSchema.safeParse({
    name: formData.get("name"),
    category: formData.get("category"),
    colors: formData.getAll("colors"),
    brand: formData.get("brand") || undefined,
    size: formData.get("size") || undefined,
    date_purchased: formData.get("date_purchased") || undefined,
    notes: formData.get("notes") || undefined,
    is_active: true,
  })
}

type ParsedItem = NonNullable<ReturnType<typeof parseItem>["data"]>

function itemFields(data: ParsedItem) {
  return {
    ...data,
    is_active: data.is_active ?? true,
    brand: data.brand || null,
    size: data.size || null,
    date_purchased: data.date_purchased || null,
    notes: data.notes || null,
  }
}

export async function createClothingItemAction(formData: FormData) {
  const parsed = parseItem(formData)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  const item = await createClothingItem({
    ...itemFields(parsed.data),
    photo_url: null,
    ...(await photoChange(formData, "clothing-photos")),
  })

  revalidatePath("/closet")
  return { success: true, id: item.id }
}

export async function updateClothingItemAction(id: string, formData: FormData) {
  const parsed = parseItem(formData)
  if (!parsed.success) return { error: parsed.error.flatten().fieldErrors }

  await updateClothingItem(id, {
    ...itemFields(parsed.data),
    ...(await photoChange(formData, "clothing-photos")),
  })

  revalidatePath("/closet")
  revalidatePath(`/closet/${id}`)
  return { success: true }
}

export async function deleteClothingItemAction(id: string) {
  await deleteClothingItem(id)
  revalidatePath("/closet")
  return { success: true }
}
