import { HeaderSkeleton, ListSkeleton, Skeleton } from "@/components/ui/skeleton"

export default function StatisticsLoading() {
  return (
    <main className="mx-auto max-w-list">
      <HeaderSkeleton />
      <div className="space-y-8">
        <div className="space-y-4">
          <div className="flex gap-10">
            <Skeleton className="h-16 w-24 rounded-sm" />
            <Skeleton className="h-16 w-24 rounded-sm" />
          </div>
          <Skeleton className="h-5 w-full rounded-sm" />
          <Skeleton className="h-5 w-2/3 rounded-sm" />
        </div>
        <ListSkeleton rows={5} thumb="h-16 w-12" />
      </div>
    </main>
  )
}
