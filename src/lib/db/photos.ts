import { createClient } from "@/lib/supabase/server"

type Bucket = "clothing-photos" | "outfit-photos" | "lookbook-composites"

const EXTENSIONS: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png" }

// Every upload gets a new path, so a replaced photo also gets a new URL past the image caches.
export async function uploadPhoto(bucket: Bucket, file: File): Promise<string> {
  const ext = EXTENSIONS[file.type]
  if (!ext) throw new Error(`Unsupported photo type: ${file.type}`)

  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) throw new Error("Not authenticated")

  const path = `${user.id}/${crypto.randomUUID()}.${ext}`
  const { error } = await supabase.storage.from(bucket).upload(path, file)
  if (error) throw new Error(error.message)

  return supabase.storage.from(bucket).getPublicUrl(path).data.publicUrl
}

/** The photo_url change a form asks for: a new upload, a removal, or nothing. */
export async function photoChange(formData: FormData, bucket: Bucket): Promise<{ photo_url?: string | null }> {
  const file = formData.get("photo")
  if (file instanceof File && file.size > 0) return { photo_url: await uploadPhoto(bucket, file) }
  return formData.has("remove_photo") ? { photo_url: null } : {}
}
