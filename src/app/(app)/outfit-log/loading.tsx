import { HeaderSkeleton, ListSkeleton, Skeleton } from "@/components/ui/skeleton"

export default function OutfitLogLoading() {
  return (
    <main className="mx-auto max-w-list">
      <HeaderSkeleton />
      <Skeleton className="mx-auto mb-4 h-11 w-40 rounded-sm" />
      <Skeleton className="mb-2 h-7 w-28 rounded-sm" />
      <ListSkeleton thumb="h-20 w-15" />
    </main>
  )
}
