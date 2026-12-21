import { createClient } from "@/lib/supabase/server"

const UNIQUE_VIOLATION = "23505"

/**
 * Adds a request for an account. An address that already asked counts as added, so the form never
 * tells a visitor who has asked before. Anyone may insert and no one may read: see migration 006.
 */
export async function createAccountRequest(request: { name: string; email: string }): Promise<void> {
  const supabase = await createClient()
  const { error } = await supabase.from("account_requests").insert(request)
  if (error && error.code !== UNIQUE_VIOLATION) throw new Error(error.message)
}
