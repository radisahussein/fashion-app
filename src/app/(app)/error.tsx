"use client"

import { CircleAlert } from "lucide-react"
import { Button } from "@/components/ui/button"
import { EmptyState } from "@/components/ui/empty-state"

export default function AppError({ unstable_retry }: { error: Error & { digest?: string }; unstable_retry: () => void }) {
  return (
    <main>
      <EmptyState icon={CircleAlert} title="This page didn't load" action={<Button onClick={() => unstable_retry()}>Try again</Button>}>
        Check your connection, then try again.
      </EmptyState>
    </main>
  )
}
