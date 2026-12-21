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
      trailing={<LaundryStatus session={session} />}
      className={statusRow(session)}
    />
  )
}
