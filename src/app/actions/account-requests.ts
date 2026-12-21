"use server"

import { accountRequestSchema } from "@/lib/schemas/account-request"
import { createClient } from "@/lib/supabase/server"

export type RequestResult = { ok: true } | { ok: false; error: string; fields?: { name?: string[]; email?: string[] } }

const UNIQUE_VIOLATION = "23505"

/** Cloudflare Turnstile's check; skipped while no secret is set, so local runs and previews need none. */
async function passesBotCheck(token: FormDataEntryValue | null) {
  const secret = process.env.TURNSTILE_SECRET_KEY
  if (!secret) return true
  if (typeof token !== "string" || !token) return false
  try {
    const res = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST",
      body: new URLSearchParams({ secret, response: token }),
    })
    return ((await res.json()) as { success?: boolean }).success === true
  } catch {
    return false
  }
}

export async function requestAccountAction(formData: FormData): Promise<RequestResult> {
  // A filled trap field means a script, not a person: answer as if it worked and write nothing.
  if (formData.get("website")) return { ok: true }

  const parsed = accountRequestSchema.safeParse({ name: formData.get("name"), email: formData.get("email") })

  if (!parsed.success) {
    return { ok: false, error: "Check the fields.", fields: parsed.error.flatten().fieldErrors }
  }

  if (!(await passesBotCheck(formData.get("cf-turnstile-response")))) {
    return { ok: false, error: "The bot check did not pass. Reload the page and try again." }
  }

  const supabase = await createClient()
  const { error } = await supabase.from("account_requests").insert({ name: parsed.data.name, email: parsed.data.email })

  // The same address twice looks like success, so the form never says who already asked.
  if (error && error.code !== UNIQUE_VIOLATION) {
    return { ok: false, error: "Your request did not go through. Try again in a moment." }
  }
  return { ok: true }
}
