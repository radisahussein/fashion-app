import { NextResponse, type NextRequest } from "next/server"
import { createClient } from "@/lib/supabase/server"
import { getLookbook, updateLookbook } from "@/lib/db/lookbooks"
import { uploadPhoto } from "@/lib/db/photos"
import { buildComposite } from "@/lib/image/composite"

export const runtime = "nodejs"
export const maxDuration = 30

export async function POST(request: NextRequest) {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 })

  const id = request.nextUrl.searchParams.get("id")
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 })

  const lookbook = await getLookbook(id)
  if (!lookbook) return NextResponse.json({ error: "Not found" }, { status: 404 })

  const photoUrls = (lookbook.items ?? [])
    .map((i) => i.photo_url)
    .filter(Boolean) as string[]

  if (photoUrls.length === 0) {
    return NextResponse.json({ error: "No photos on items" }, { status: 400 })
  }

  const png = await buildComposite(photoUrls)
  const url = await uploadPhoto("lookbook-composites", new File([new Uint8Array(png)], "composite.png", { type: "image/png" }))
  await updateLookbook(id, { composite_image_url: url })

  return NextResponse.json({ url })
}
