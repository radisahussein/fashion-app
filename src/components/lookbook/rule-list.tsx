import { Check, X } from "lucide-react"
import { List, ListRow } from "@/components/ui/list"
import { cn } from "@/lib/utils"
import type { RuleResult } from "@/lib/lookbook/requirements"

/** A lookbook's rules as rows: a sage check for each rule the outfit meets, a brick cross for each it misses. */
export function RuleList({ rules }: { rules: RuleResult[] }) {
  return (
    <List>
      {rules.map((rule) => (
        <ListRow
          key={rule.label}
          leading={
            <span
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full",
                rule.met ? "bg-sage-soft text-sage" : "bg-brick-soft text-brick"
              )}
            >
              {rule.met ? <Check size={16} strokeWidth={2} aria-hidden /> : <X size={16} strokeWidth={2} aria-hidden />}
            </span>
          }
          title={
            <>
              <span className="sr-only">{rule.met ? "Met: " : "Not met: "}</span>
              {rule.label}
            </>
          }
          trailing={
            rule.count && (
              <span className={cn("text-label tabular-nums", rule.met ? "text-ink-2" : "font-medium text-brick")}>
                {rule.count}
              </span>
            )
          }
        />
      ))}
    </List>
  )
}
