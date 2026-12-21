import type { Metadata, Viewport } from "next"
import { Fraunces, Geist } from "next/font/google"
import { Toaster } from "@/components/ui/toast"
import "./globals.css"

const geist = Geist({ variable: "--font-geist", subsets: ["latin"] })

// Titles, dates and numerals only. SOFT and opsz are set per role in globals.css.
const fraunces = Fraunces({ variable: "--font-fraunces", subsets: ["latin"], axes: ["SOFT", "opsz"] })

export const metadata: Metadata = {
  title: "Wardrobe",
  description: "A paper journal for your closet: log outfits, plan from lookbooks and track the laundry.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Wardrobe",
  },
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#faf6f1",
  viewportFit: "cover",
}

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {
  return (
    <html lang="en" className={`${geist.variable} ${fraunces.variable}`}>
      <body>
        {children}
        <Toaster />
      </body>
    </html>
  )
}
