// @vitest-environment node
import { describe, it, expect, vi, beforeEach } from "vitest"
import { NextRequest } from "next/server"
import { getRedirectUrl, unstable_doesMiddlewareMatch } from "next/experimental/testing/server"
import { config, proxy } from "@/proxy"

const session = vi.hoisted(() => ({ user: null as { id: string } | null }))

// The proxy asks Supabase who is signed in; the test decides the answer.
vi.mock("@supabase/ssr", () => ({
  createServerClient: () => ({ auth: { getUser: async () => ({ data: { user: session.user } }) } }),
}))

const visit = async (path: string) => getRedirectUrl(await proxy(new NextRequest(`https://wardrobe.test${path}`)))

describe("proxy", () => {
  beforeEach(() => {
    session.user = null
  })

  it("shows a signed-out visitor the homepage at the front door", async () => {
    expect(await visit("/")).toBe("https://wardrobe.test/welcome")
    expect(await visit("/welcome")).toBeNull()
  })

  it("sends a signed-in person from the homepage to home", async () => {
    session.user = { id: "00000000-0000-4000-8000-000000000001" }
    expect(await visit("/welcome")).toBe("https://wardrobe.test/")
  })

  it("sends a signed-out visitor to the sign-in page", async () => {
    expect(await visit("/closet")).toBe("https://wardrobe.test/login")
    expect(await visit("/api/composite/trigger")).toBe("https://wardrobe.test/login")
  })

  it("lets a signed-out visitor reach the sign-in page", async () => {
    expect(await visit("/login")).toBeNull()
  })

  it("sends a signed-in person from the sign-in page to home", async () => {
    session.user = { id: "00000000-0000-4000-8000-000000000001" }
    expect(await visit("/login")).toBe("https://wardrobe.test/")
  })

  it("lets a signed-in person through", async () => {
    session.user = { id: "00000000-0000-4000-8000-000000000001" }
    expect(await visit("/outfit-log/new")).toBeNull()
  })
})

describe("proxy matcher", () => {
  const runsOn = (url: string) => unstable_doesMiddlewareMatch({ config, url })

  it("guards pages and route handlers", () => {
    expect(runsOn("/")).toBe(true)
    expect(runsOn("/closet/10000000-0000-4000-8000-000000000004")).toBe(true)
    expect(runsOn("/api/composite/trigger")).toBe(true)
  })

  // The home-screen icon and manifest load before anyone signs in.
  it("skips build files, icons and the manifest", () => {
    expect(runsOn("/_next/static/chunks/main.js")).toBe(false)
    expect(runsOn("/manifest.json")).toBe(false)
    expect(runsOn("/icons/icon-192.png")).toBe(false)
    expect(runsOn("/apple-icon.png")).toBe(false)
  })
})
