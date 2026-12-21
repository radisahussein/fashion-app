import { HeaderSkeleton, ListSkeleton } from "@/components/ui/skeleton"

export default function LaundryLoading() {
  return (
    <main className="mx-auto max-w-list">
      <HeaderSkeleton />
      <ListSkeleton rows={3} />
    </main>
  )
}
