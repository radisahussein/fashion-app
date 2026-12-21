import { cn } from "@/lib/utils"
import { listItem } from "@/components/ui/list"

/** A static block in the shape of what loads; nothing pulses. */
function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
  return <div aria-hidden className={cn("rounded-md bg-sunken", className)} {...props} />
}

/** A page header's title, where PageHeader will draw it. */
function HeaderSkeleton() {
  return <Skeleton className="mt-1 mb-7 h-9 w-40" />
}

/** A grouped list's rows, each with a thumbnail of the given size when `thumb` names one. */
function ListSkeleton({ rows = 5, thumb }: { rows?: number; thumb?: string }) {
  return (
    <div aria-hidden className="overflow-hidden rounded-lg border border-line bg-surface">
      {Array.from({ length: rows }, (_, i) => (
        <div key={i} className={cn(listItem, "flex min-h-14 items-center gap-3 px-4 py-3")}>
          {thumb && <Skeleton className={cn("shrink-0 rounded-sm", thumb)} />}
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-1/2 rounded-sm" />
            <Skeleton className="h-3.5 w-3/4 rounded-sm" />
          </div>
        </div>
      ))}
    </div>
  )
}

/** A grid of tiles: a 3:4 picture well, then a name line. */
function GridSkeleton({ tiles = 6 }: { tiles?: number }) {
  return (
    <div aria-hidden className="grid grid-cols-[repeat(auto-fill,minmax(156px,1fr))] gap-x-3 gap-y-5 lg:grid-cols-[repeat(auto-fill,minmax(180px,1fr))] lg:gap-x-4">
      {Array.from({ length: tiles }, (_, i) => (
        <div key={i}>
          <Skeleton className="aspect-[3/4]" />
          <Skeleton className="mt-2 h-4 w-3/4 rounded-sm" />
        </div>
      ))}
    </div>
  )
}

export { Skeleton, HeaderSkeleton, ListSkeleton, GridSkeleton }
