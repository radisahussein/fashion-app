import { HeaderSkeleton, ListSkeleton } from "@/components/ui/skeleton"

export default function LaundryLoading() {
  return (
    <main className="max-w-list">
      <HeaderSkeleton />
      <ListSkeleton rows={3} />
    </main>
  )
}
