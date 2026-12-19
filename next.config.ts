import type { NextConfig } from "next"

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL
const photos = supabaseUrl ? new URL("/storage/v1/object/public/**", supabaseUrl) : undefined

const nextConfig: NextConfig = {
  images: {
    remotePatterns: photos ? [photos] : [],
    // Next 16 refuses to optimize images from private addresses; only the local Supabase stack needs it.
    dangerouslyAllowLocalIP: photos?.hostname === "127.0.0.1" || photos?.hostname === "localhost",
  },
}

export default nextConfig
