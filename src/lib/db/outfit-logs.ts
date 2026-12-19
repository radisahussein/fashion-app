"use server"

import { createClient } from "@/lib/supabase/server"
import { replaceItems } from "@/lib/db/item-links"
import type { OutfitLog, CreateOutfitLog } from "@/types"

export async function getOutfitLogs(limit?: number): Promise<OutfitLog[]> {
  const supabase = await createClient()
  const query = supabase
    .from("outfit_logs")
    .select(`*, items:outfit_log_items(clothing_item:clothing_items(*))`)
    .order("worn_date", { ascending: false })
  const { data, error } = await (limit ? query.limit(limit) : query)

  if (error) throw new Error(error.message)

  return (data ?? []).map(normalizeLog)
}

/** How many logs were worn on or after `since` (YYYY-MM-DD), or in all. */
export async function countOutfitLogs(since?: string): Promise<number> {
  const supabase = await createClient()
  const query = supabase.from("outfit_logs").select("id", { count: "exact", head: true })
  const { count, error } = await (since ? query.gte("worn_date", since) : query)
  if (error) throw new Error(error.message)
  return count ?? 0
}

export async function getOutfitLog(id: string): Promise<OutfitLog | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outfit_logs")
    .select(`*, items:outfit_log_items(clothing_item:clothing_items(*))`)
    .eq("id", id)
    .single()

  if (error) return null
  return normalizeLog(data)
}

// outfit_logs is UNIQUE (user_id, worn_date): one log per day.
const DATE_TAKEN = "23505"

function linkItems(logId: string, itemIds: string[]) {
  return replaceItems("outfit_log_items", { outfit_log_id: logId }, itemIds.map((clothing_item_id) => ({ clothing_item_id })))
}

/** Returns null when that date already has a log. */
export async function createOutfitLog(log: CreateOutfitLog, itemIds: string[]): Promise<OutfitLog | null> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data, error } = await supabase
    .from("outfit_logs")
    .insert({ ...log, user_id: user.id })
    .select()
    .single()
  if (error?.code === DATE_TAKEN) return null
  if (error) throw new Error(error.message)

  // A log left without its items would still hold its date and block the retry.
  await linkItems(data.id, itemIds).catch(async (e) => {
    await deleteOutfitLog(data.id)
    throw e
  })
  return data
}

/** Returns null when the new date already has a log. */
export async function updateOutfitLog(id: string, log: Partial<CreateOutfitLog>, itemIds: string[]): Promise<OutfitLog | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("outfit_logs")
    .update(log)
    .eq("id", id)
    .select()
    .single()
  if (error?.code === DATE_TAKEN) return null
  if (error) throw new Error(error.message)

  await linkItems(id, itemIds)
  return data
}

export async function deleteOutfitLog(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from("outfit_logs").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function normalizeLog(raw: any): OutfitLog {
  const { items, ...rest } = raw
  return {
    ...rest,
    items: (items ?? []).map((i: { clothing_item: unknown }) => i.clothing_item),
  }
}
