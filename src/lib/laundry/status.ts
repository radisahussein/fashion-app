import type { LaundryStatus } from "@/types"

/**
 * A session is completed once every item is back. Until then it stays ongoing, and only a session
 * the person ended with items still out is partial: those items are missing, not just late.
 */
export function sessionStatus(itemIds: string[], returnedIds: string[], ended: boolean): LaundryStatus {
  if (itemIds.every((id) => returnedIds.includes(id))) return "completed"
  return ended ? "partial" : "ongoing"
}

/** What a session's status chip says: "1 of 3 back" while open, then "All back" or "2 missing". */
export function statusText(status: LaundryStatus, items: { returned: boolean }[]): string {
  const back = items.filter((item) => item.returned).length
  if (status === "completed") return "All back"
  if (status === "partial") return `${items.length - back} missing`
  return `${back} of ${items.length} back`
}
