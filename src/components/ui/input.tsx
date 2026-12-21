import * as React from "react"
import { ChevronDown } from "lucide-react"
import { cn } from "@/lib/utils"

const field =
  "w-full min-w-0 rounded-md border border-line-strong bg-surface px-3.5 text-body text-ink outline-none transition-colors placeholder:text-ink-2 focus:border-accent focus:ring-2 focus:ring-accent/25 aria-invalid:border-brick disabled:opacity-45"

function Input({ className, ...props }: React.ComponentProps<"input">) {
  return <input className={cn(field, "h-11", className)} {...props} />
}

/** A native select keeps the phone's own picker; only its arrow is drawn. */
function Select({ className, ...props }: React.ComponentProps<"select">) {
  return (
    <div className="relative">
      <select className={cn(field, "h-11 appearance-none pr-10", className)} {...props} />
      <ChevronDown size={16} strokeWidth={1.75} aria-hidden className="pointer-events-none absolute top-1/2 right-3.5 -translate-y-1/2 text-ink-2" />
    </div>
  )
}

function Textarea({ className, ...props }: React.ComponentProps<"textarea">) {
  return <textarea className={cn(field, "resize-none py-2.5", className)} {...props} />
}

export { Input, Select, Textarea }
