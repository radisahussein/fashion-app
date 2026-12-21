// @vitest-environment node
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest"
import { requestAccountAction } from "@/app/actions/account-requests"

const db = vi.hoisted(() => ({ insert: vi.fn(), fails: false }))

vi.mock("@/lib/db/account-requests", () => ({
  createAccountRequest: async (row: unknown) => {
    db.insert(row)
    if (db.fails) throw new Error("database down")
  },
}))

const form = (fields: Record<string, string>) => {
  const data = new FormData()
  for (const [key, value] of Object.entries(fields)) data.set(key, value)
  return data
}

// The request form stores a name and a lower-cased email and never reveals who already asked.
describe("requestAccountAction", () => {
  beforeEach(() => {
    db.insert.mockClear()
    db.fails = false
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

  it("reports a database failure", async () => {
    db.fails = true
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

// A visitor asking twice, and a database that refuses, differ only in the error code the insert returns.
describe("createAccountRequest", () => {
  const insert = vi.hoisted(() => vi.fn())
  vi.doMock("@/lib/supabase/server", () => ({ createClient: async () => ({ from: () => ({ insert }) }) }))
  const load = async () => (await vi.importActual<typeof import("@/lib/db/account-requests")>("@/lib/db/account-requests")).createAccountRequest

  it("counts an address that already asked as added", async () => {
    insert.mockResolvedValue({ error: { code: "23505", message: "duplicate key" } })
    await expect((await load())({ name: "Maya", email: "maya@example.com" })).resolves.toBeUndefined()
  })

  it("throws any other database error", async () => {
    insert.mockResolvedValue({ error: { code: "42501", message: "permission denied" } })
    await expect((await load())({ name: "Maya", email: "maya@example.com" })).rejects.toThrow("permission denied")
  })
})
