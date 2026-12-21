import { GridSkeleton, HeaderSkeleton } from "@/components/ui/skeleton"

export default function LookbookLoading() {
  return (
    <main className="mx-auto max-w-grid">
      <HeaderSkeleton />
      <GridSkeleton tiles={4} />
    </main>
  )
}
