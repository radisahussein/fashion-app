import { GridSkeleton, HeaderSkeleton, Skeleton } from "@/components/ui/skeleton"

export default function ClosetLoading() {
  return (
    <main className="mx-auto max-w-grid">
      <HeaderSkeleton />
      <div className="mb-4 flex gap-2 overflow-hidden py-2">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} className="h-9 w-20 shrink-0 rounded-full" />
        ))}
      </div>
      <GridSkeleton />
    </main>
  )
}
