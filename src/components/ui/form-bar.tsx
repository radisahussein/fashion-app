import { Button } from "@/components/ui/button"
import { FieldError } from "@/components/ui/label"

interface Props {
  pending: boolean
  /** The submit's busy label, such as "Saving…". */
  pendingLabel?: string
  /** Items picked in the form; the label carries the count when there are any. */
  count?: number
  /** Why the last save failed; it sits on the bar so a phone shows it wherever the form is scrolled. */
  error?: string | null
  children: string
}

/**
 * A form's one submit. On a phone it sticks to the foot of the screen in the tab bar's place, which
 * form routes hide; the negative bottom margin takes it over the page's bottom padding. On a laptop
 * it simply ends the form. Cancel is the header's back button.
 */
export function FormBar({ pending, pendingLabel = "Saving…", count, error, children }: Props) {
  const label = count ? `${children} · ${count} ${count === 1 ? "item" : "items"}` : children
  return (
    <div className="sticky bottom-0 z-20 -mx-5 -mb-12 border-t border-line bg-surface px-5 pt-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] lg:static lg:mx-0 lg:mb-0 lg:border-0 lg:bg-transparent lg:p-0">
      {error && (
        <div role="alert" className="mb-3">
          <FieldError>{error}</FieldError>
        </div>
      )}
      <Button type="submit" disabled={pending} aria-busy={pending} className="w-full tabular-nums lg:w-auto">
        {pending ? pendingLabel : label}
      </Button>
    </div>
  )
}
