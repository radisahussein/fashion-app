"use server"

import { revalidatePath } from "next/cache"
import { createLaundrySession, saveReturns, deleteLaundrySession, type Returns } from "@/lib/db/laundry"

export async function createLaundrySessionAction(formData: FormData) {
  try {
    const location_name = formData.get("location_name") as string
    const start_date = formData.get("start_date") as string
    const end_date = (formData.get("end_date") as string) || null
    const priceRaw = formData.get("price") as string
    const weightRaw = formData.get("weight_kg") as string
    const notes = (formData.get("notes") as string) || null
    const itemIds = formData.getAll("item_ids") as string[]

    if (!location_name?.trim()) return { error: "Location name is required" }
    if (!start_date) return { error: "Start date is required" }
    if (end_date && end_date < start_date) return { error: "Pick a pickup date on or after drop-off", field: "end_date" }

    const price = priceRaw ? parseFloat(priceRaw) : null
    const weight_kg = weightRaw ? parseFloat(weightRaw) : null

    const session = await createLaundrySession(
      { location_name: location_name.trim(), start_date, end_date, price, weight_kg, notes },
      itemIds
    )
    revalidatePath("/laundry")
    revalidatePath("/closet")
    return { id: session.id }
  } catch {
    return { error: "Couldn't start the session. Check your connection, then try again." }
  }
}

export async function saveReturnsAction(sessionId: string, returns: Returns) {
  try {
    await saveReturns(sessionId, returns)
    revalidatePath(`/laundry/${sessionId}`)
    revalidatePath("/laundry")
    revalidatePath("/closet")
    return { ok: true }
  } catch {
    return { error: "Failed to save returned items" }
  }
}

export async function deleteLaundrySessionAction(id: string) {
  try {
    await deleteLaundrySession(id)
    revalidatePath("/laundry")
    revalidatePath("/closet")
    return { ok: true }
  } catch {
    return { error: "Failed to delete session" }
  }
}
