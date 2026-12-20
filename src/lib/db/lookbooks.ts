import { createClient } from "@/lib/supabase/server"
import { replaceItems } from "@/lib/db/item-links"
import type { ClothingItem, Lookbook, CreateLookbook, UpdateLookbook } from "@/types"

function linkItems(lookbookId: string, itemIds: string[]) {
  const rows = itemIds.map((clothing_item_id, layer_order) => ({ clothing_item_id, layer_order }))
  return replaceItems("lookbook_items", { lookbook_id: lookbookId }, rows)
}

export async function getLookbooks(): Promise<Lookbook[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("lookbooks")
    .select(`*, items:lookbook_items(layer_order, clothing_item:clothing_items(*))`)
    .order("created_at", { ascending: false })

  if (error) throw new Error(error.message)
  return (data ?? []).map(normalizeEntry)
}

export async function getLookbook(id: string): Promise<Lookbook | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("lookbooks")
    .select(`*, items:lookbook_items(layer_order, clothing_item:clothing_items(*))`)
    .eq("id", id)
    .single()

  if (error) return null
  return normalizeEntry(data)
}

export async function createLookbook(
  lookbook: CreateLookbook,
  itemIds: string[]
): Promise<Lookbook> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data, error } = await supabase
    .from("lookbooks")
    .insert({ ...lookbook, user_id: user.id })
    .select()
    .single()

  if (error) throw new Error(error.message)

  await linkItems(data.id, itemIds)
  return data
}

export async function updateLookbook(
  id: string,
  updates: UpdateLookbook,
  itemIds?: string[]
): Promise<Lookbook> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("lookbooks")
    .update(updates)
    .eq("id", id)
    .select()
    .single()

  if (error) throw new Error(error.message)

  if (itemIds) await linkItems(id, itemIds)
  return data
}

export async function deleteLookbook(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from("lookbooks").delete().eq("id", id)
  if (error) throw new Error(error.message)
}

type LookbookRow = Omit<Lookbook, "items"> & { items: { layer_order: number; clothing_item: ClothingItem }[] | null }

function normalizeEntry({ items, ...rest }: LookbookRow): Lookbook {
  return {
    ...rest,
    items: (items ?? []).sort((a, b) => a.layer_order - b.layer_order).map((i) => i.clothing_item),
  }
}
