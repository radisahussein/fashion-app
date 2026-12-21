import * as React from "react"
import { CircleAlert } from "lucide-react"
import { cn } from "@/lib/utils"

function Label({ className, optional, children, ...props }: React.ComponentProps<"label"> & { optional?: boolean }) {
  return (
    <label className={cn("block text-label font-medium text-ink", className)} {...props}>
      {children}
      {optional && <span className="font-normal text-ink-2"> (optional)</span>}
    </label>
  )
}

/** A field's error, below it; give the field aria-invalid and point its aria-describedby at `id`. */
function FieldError({ id, children }: { id?: string; children: React.ReactNode }) {
  return (
    <p id={id} className="flex items-center gap-1.5 text-label text-brick">
      <CircleAlert size={16} strokeWidth={1.75} aria-hidden className="shrink-0" />
      {children}
    </p>
  )
}

export { Label, FieldError }
