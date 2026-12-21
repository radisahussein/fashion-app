import { HeaderSkeleton, ListSkeleton, Skeleton } from "@/components/ui/skeleton"

export default function StatisticsLoading() {
  return (
    <main className="mx-auto max-w-list">
      <HeaderSkeleton />
      <div className="space-y-8">
        <div className="space-y-2">
          <Skeleton className="h-5 w-full rounded-sm" />
          <Skeleton className="h-5 w-2/3 rounded-sm" />
        </div>
        <Skeleton className="h-10 w-16 rounded-sm" />
        <ListSkeleton rows={4} thumb="h-16 w-12" />
      </div>
    </main>
  )
}
