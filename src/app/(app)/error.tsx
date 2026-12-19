"use client"

import { Button } from "@/components/ui/button"

export default function AppError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <main className="px-4 flex flex-col items-center justify-center py-24 text-center space-y-3">
      <p className="text-base font-semibold">Something went wrong</p>
      <p className="text-sm text-muted-foreground max-w-[240px]">Check your connection and try again.</p>
      <Button
        onClick={() => unstable_retry()}
        className="rounded-xl bg-primary text-primary-foreground hover:bg-primary/90"
      >
        Try again
      </Button>
    </main>
  )
}
