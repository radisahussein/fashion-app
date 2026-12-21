// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { requestAccountAction } from "@/app/actions/account-requests"

const db = vi.hoisted(() => ({ insert: vi.fn(), error: null as { code: string } | null }))

vi.mock("@/lib/supabase/server", () => ({
  createClient: async () => ({ from: () => ({ insert: async (row: unknown) => (db.insert(row), { error: db.error }) }) }),
}))

const form = (fields: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

// Intent: SCR-91's answer "request an account": a name and email are stored, the form never says who already asked.
describe("requestAccountAction", () => {
  beforeEach(() => {
    db.insert.mockClear()
    db.error = null
  })
  afterEach(() => vi.unstubAllEnvs())

  it("stores the name and a lower-cased email", async () => {
    expect(await requestAccountAction(form({ name: " Maya Chen ", email: "Maya@Example.com" }))).toEqual({ ok: true })
    expect(db.insert).toHaveBeenCalledWith({ name: "Maya Chen", email: "maya@example.com" })
  })

  it("asks for a valid email and writes nothing", async () => {
    const result = await requestAccountAction(form({ name: "Maya", email: "not-an-email" }))
    expect(result).toMatchObject({ ok: false, fields: { email: ["Enter a valid email"] } })
    expect(db.insert).not.toHaveBeenCalled()
  })

  it("answers a filled trap field as a success and writes nothing", async () => {
    expect(await requestAccountAction(form({ name: "Bot", email: "bot@example.com", website: "https://spam.test" }))).toEqual({ ok: true })
    expect(db.insert).not.toHaveBeenCalled()
  })

  it("treats an address that already asked as a success", async () => {
    db.error = { code: "23505" }
    expect(await requestAccountAction(form({ name: "Maya", email: "maya@example.com" }))).toEqual({ ok: true })
  })

  it("reports any other database failure", async () => {
    db.error = { code: "42501" }
    expect(await requestAccountAction(form({ name: "Maya", email: "maya@example.com" }))).toMatchObject({ ok: false })
  })

  it("refuses a request without a passing bot check once a secret is set", async () => {
    vi.stubEnv("TURNSTILE_SECRET_KEY", "secret")
    const fetchMock = vi.fn(async () => Response.json({ success: false }))
    vi.stubGlobal("fetch", fetchMock)
    expect(await requestAccountAction(form({ name: "Maya", email: "maya@example.com" }))).toMatchObject({ ok: false })
    expect(await requestAccountAction(form({ name: "Maya", email: "maya@example.com", "cf-turnstile-response": "t" }))).toMatchObject({ ok: false })
    expect(db.insert).not.toHaveBeenCalled()
    fetchMock.mockImplementation(async () => Response.json({ success: true }))
    expect(await requestAccountAction(form({ name: "Maya", email: "maya@example.com", "cf-turnstile-response": "t" }))).toEqual({ ok: true })
    vi.unstubAllGlobals()
  })
})
