import { createClient } from "@/lib/supabase/server"
import { localDay } from "@/lib/dates"
import { sessionStatus } from "@/lib/laundry/status"
import type { LaundrySession, LaundryItem } from "@/types"

type SessionRow = Omit<LaundrySession, "items"> & { laundry_items: LaundryItem[] | null }

function normalizeSession({ laundry_items, ...rest }: SessionRow): LaundrySession {
  return { ...rest, items: laundry_items ?? [] }
}

export async function getLaundrySessions(): Promise<LaundrySession[]> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("laundry_sessions")
    .select(`*, laundry_items(*, clothing_item:clothing_items(*))`)
    .order("created_at", { ascending: false })
  if (error) throw error
  return (data ?? []).map(normalizeSession)
}

export async function getLaundrySession(id: string): Promise<LaundrySession | null> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("laundry_sessions")
    .select(`*, laundry_items(*, clothing_item:clothing_items(*))`)
    .eq("id", id)
    .single()
  if (error) return null
  return normalizeSession(data)
}

// By item, not session status: a partial session still has items out.
export async function getActiveSessionItemIds(): Promise<Set<string>> {
  const supabase = await createClient()
  const { data, error } = await supabase
    .from("laundry_items")
    .select("clothing_item_id")
    .eq("returned", false)
  if (error) throw error
  return new Set(data.map((row) => row.clothing_item_id))
}

export async function createLaundrySession(
  input: {
    location_name: string
    start_date: string
    end_date: string | null
    price: number | null
    weight_kg: number | null
    notes: string | null
  },
  itemIds: string[]
): Promise<LaundrySession> {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const { data: session, error } = await supabase
    .from("laundry_sessions")
    .insert({ ...input, user_id: user.id, status: "ongoing" })
    .select()
    .single()
  if (error) throw error

  if (itemIds.length > 0) {
    const { error: itemError } = await supabase.from("laundry_items").insert(
      itemIds.map((clothing_item_id) => ({ session_id: session.id, clothing_item_id, returned: false }))
    )
    if (itemError) throw itemError
  }

  return getLaundrySession(session.id) as Promise<LaundrySession>
}

export interface Returns {
  returnedIds: string[]
  notes: Record<string, string> // condition note by clothing item id
  end: boolean
}

/** Saves which items came back and in what condition; `end` takes stock and closes the session. */
export async function saveReturns(sessionId: string, { returnedIds, notes, end }: Returns): Promise<void> {
  const supabase = await createClient()
  const session = await getLaundrySession(sessionId)
  if (!session) throw new Error("Session not found")

  const items = session.items ?? []
  const rows = items.map(({ id, clothing_item_id }) => ({
    id,
    session_id: sessionId,
    clothing_item_id,
    returned: returnedIds.includes(clothing_item_id),
    condition_note: notes[clothing_item_id]?.trim() || null,
  }))
  const { error } = await supabase.from("laundry_items").upsert(rows)
  if (error) throw error

  const ended = end || session.status !== "ongoing"
  const status = sessionStatus(items.map((i) => i.clothing_item_id), returnedIds, ended)
  const end_date = session.end_date ?? (status === "ongoing" ? null : localDay())
  const { error: statusError } = await supabase.from("laundry_sessions").update({ status, end_date }).eq("id", sessionId)
  if (statusError) throw statusError
}

export async function deleteLaundrySession(id: string): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from("laundry_sessions").delete().eq("id", id)
  if (error) throw error
}
