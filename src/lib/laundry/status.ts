import type { LaundryStatus } from "@/types"

/**
 * A session is completed once every item is back. Until then it stays ongoing, and only a session
 * the person ended with items still out is partial: those items are missing, not just late.
 */
export function sessionStatus(itemIds: string[], returnedIds: string[], ended: boolean): LaundryStatus {
  if (itemIds.every((id) => returnedIds.includes(id))) return "completed"
  return ended ? "partial" : "ongoing"
}

export const STATUS_LABEL: Record<LaundryStatus, string> = {
  ongoing: "Ongoing",
  completed: "All returned",
  partial: "Items missing",
}
