import { Badge } from "@/components/ui/badge"
import { cn } from "@/lib/utils"

export function InLaundryBadge({ className }: { className?: string }) {
  return <Badge className={cn("bg-laundry text-white text-[10px] px-2 py-0.5 rounded-full", className)}>In laundry</Badge>
}
