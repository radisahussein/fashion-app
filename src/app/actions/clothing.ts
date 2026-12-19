"use server"

import { revalidatePath } from "next/cache"
import { clothingItemSchema } from "@/lib/schemas/clothing"
import {
  createClothingItem,
  updateClothingItem,
  deleteClothingItem,
} from "@/lib/db/clothing"
import { photoChange } from "@/lib/db/photos"

export async function createClothingItemAction(formData: FormData) {
  const raw = {
    name: formData.get("name"),
    category: formData.get("category"),
    colors: formData.getAll("colors"),
    brand: formData.get("brand") || undefined,
    size: formData.get("size") || undefined,
    date_purchased: formData.get("date_purchased") || undefined,
    notes: formData.get("notes") || undefined,
    is_active: true,
  }

  const parsed = clothingItemSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  const item = await createClothingItem({
    ...parsed.data,
    is_active: parsed.data.is_active ?? true,
    brand: parsed.data.brand || null,
    size: parsed.data.size || null,
    date_purchased: parsed.data.date_purchased || null,
    notes: parsed.data.notes || null,
    photo_url: null,
    ...(await photoChange(formData, "clothing-photos")),
  })

  revalidatePath("/closet")
  return { success: true, id: item.id }
}

export async function updateClothingItemAction(id: string, formData: FormData) {
  const raw = {
    name: formData.get("name"),
    category: formData.get("category"),
    colors: formData.getAll("colors"),
    brand: formData.get("brand") || undefined,
    size: formData.get("size") || undefined,
    date_purchased: formData.get("date_purchased") || undefined,
    notes: formData.get("notes") || undefined,
    is_active: true,
  }

  const parsed = clothingItemSchema.safeParse(raw)
  if (!parsed.success) {
    return { error: parsed.error.flatten().fieldErrors }
  }

  await updateClothingItem(id, {
    ...parsed.data,
    is_active: parsed.data.is_active ?? true,
    brand: parsed.data.brand || null,
    size: parsed.data.size || null,
    date_purchased: parsed.data.date_purchased || null,
    notes: parsed.data.notes || null,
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
