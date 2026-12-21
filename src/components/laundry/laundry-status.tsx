import { Check, TriangleAlert, WashingMachine } from "lucide-react"
import { statusText } from "@/lib/laundry/status"
import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"
import type { LaundrySession } from "@/types"

const LOOK = {
  ongoing: { tone: "amber", icon: WashingMachine, row: "" },
  completed: { tone: "sage", icon: Check, row: "" },
  partial: { tone: "brick", icon: TriangleAlert, row: "bg-brick-soft" },
} as const

/** The session's state as a chip: amber while at the laundry, sage when all back, brick when missing. */
export function LaundryStatus({ session, className }: { session: LaundrySession; className?: string }) {
  const { tone, icon } = LOOK[session.status]
  return (
    <Badge tone={tone} icon={icon} className={cn("tabular-nums", className)}>
      {statusText(session.status, session.items ?? [])}
    </Badge>
  )
}

/** A session with items missing tints its whole row; one that came back whole stays quiet. */
export const statusRow = (session: LaundrySession) => LOOK[session.status].row
