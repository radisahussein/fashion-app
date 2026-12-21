import { WashingMachine } from "lucide-react"
import { Badge } from "@/components/ui/badge"

export function InLaundryBadge({ className }: { className?: string }) {
  return (
    <Badge tone="amber" icon={WashingMachine} className={className}>
      At laundry
    </Badge>
  )
}
