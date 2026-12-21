import { CircleAlert } from "lucide-react"
import type { RequirementViolation } from "@/types"

export function RequirementViolations({ violations }: { violations: RequirementViolation[] }) {
  if (violations.length === 0) return null
  return (
    <ul className="space-y-1.5 rounded-md bg-brick-soft px-4 py-3">
      {violations.map((v) => (
        <li key={v.message} className="flex items-start gap-2 text-label text-brick">
          <CircleAlert size={16} strokeWidth={1.75} aria-hidden className="mt-0.5 shrink-0" />
          {v.message}
        </li>
      ))}
    </ul>
  )
}
