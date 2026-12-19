import type { LaundryStatus } from "@/types"

/** A session is completed when every item is back, partial when some are, ongoing when none are. */
export function sessionStatus(itemIds: string[], returnedIds: string[]): LaundryStatus {
  const back = itemIds.filter((id) => returnedIds.includes(id)).length
  if (back === itemIds.length) return "completed"
  return back === 0 ? "ongoing" : "partial"
}
