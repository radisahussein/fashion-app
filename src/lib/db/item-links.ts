import { createClient } from "@/lib/supabase/server"

/**
 * Replaces the clothing items linked to one outfit log or lookbook. The delete and insert are
 * not atomic: a failed insert leaves the list empty, so both steps throw rather than let the
 * caller report a save.
 */
export async function replaceItems(
  table: "outfit_log_items" | "lookbook_items",
  parent: { outfit_log_id: string } | { lookbook_id: string },
  rows: object[]
): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from(table).delete().match(parent)
  if (error) throw new Error(error.message)
  if (rows.length === 0) return

  const { error: insertError } = await supabase.from(table).insert(rows.map((row) => ({ ...parent, ...row })))
  if (insertError) throw new Error(insertError.message)
}
