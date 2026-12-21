import { HeaderSkeleton, Skeleton } from "@/components/ui/skeleton"

export default function HomeLoading() {
  return (
    <main className="mx-auto max-w-list">
      <HeaderSkeleton />
      <div className="space-y-8">
        <div className="grid grid-cols-[2fr_3fr] items-center gap-4 md:grid-cols-[5fr_7fr] md:gap-x-6">
          <Skeleton className="aspect-[3/4] md:row-span-2" />
          <div className="md:self-end">
            <Skeleton className="h-6 w-32 rounded-sm" />
            <Skeleton className="mt-2 h-5 w-40 rounded-sm" />
          </div>
          <Skeleton className="col-span-2 h-11 md:col-span-1 md:w-52 md:self-start" />
        </div>
        <div className="space-y-3">
          <Skeleton className="h-6 w-48 rounded-sm" />
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 6 }, (_, i) => (
              <Skeleton key={i} className="aspect-[3/4] w-24 shrink-0" />
            ))}
          </div>
        </div>
      </div>
    </main>
  )
}
