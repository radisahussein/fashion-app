import { formatDay } from "@/lib/dates"
import { LaundryStatus, statusRow } from "@/components/laundry/laundry-status"
import { ListRow } from "@/components/ui/list"
import type { LaundrySession } from "@/types"

/** A session as a grouped-list row: place, drop-off day and its status chip. */
export function LaundrySessionRow({ session }: { session: LaundrySession }) {
  return (
    <ListRow
      href={`/laundry/${session.id}`}
      title={session.location_name}
      detail={`Dropped off ${formatDay(session.start_date)}`}
      // On a tinted row the chip's own soft fill would vanish into the tint, so it sits on the surface colour.
      trailing={<LaundryStatus session={session} className={session.status !== "ongoing" ? "bg-surface" : undefined} />}
      className={statusRow(session)}
    />
  )
}
