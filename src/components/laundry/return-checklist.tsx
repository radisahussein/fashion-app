"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { Check } from "lucide-react"
import { capitalize, cn } from "@/lib/utils"
import { GarmentPicture } from "@/components/closet/garment-tile"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { FieldError } from "@/components/ui/label"
import { List, listItem } from "@/components/ui/list"
import { ConfirmButton } from "@/components/ui/sheet"
import { toast } from "@/components/ui/toast"
import { saveReturnsAction } from "@/app/actions/laundry"
import type { LaundryItem, LaundrySession } from "@/types"

interface Props {
  session: LaundrySession
}

// What a save would send, as one string, so the checklist can tell whether anything changed since the last save.
const snapshot = (returned: Set<string>, notes: Record<string, string>) => JSON.stringify([[...returned].sort(), notes])

/** Tick what came back, with a condition note for each; ending the session counts the rest as missing. */
export function ReturnChecklist({ session }: Props) {
  const router = useRouter()
  const items = session.items ?? []
  const [isPending, startTransition] = useTransition()
  const [returnedIds, setReturnedIds] = useState(
    new Set(items.filter((i) => i.returned).map((i) => i.clothing_item_id))
  )
  const [notes, setNotes] = useState<Record<string, string>>(
    Object.fromEntries(items.map((i) => [i.clothing_item_id, i.condition_note ?? ""]))
  )
  const [saved, setSaved] = useState(() => snapshot(returnedIds, notes))
  const [error, setError] = useState<string | null>(null)
  const missing = items.length - returnedIds.size
  const changed = snapshot(returnedIds, notes) !== saved

  function toggle(id: string) {
    setReturnedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function save(end: boolean) {
    startTransition(async () => {
      const result = await saveReturnsAction(session.id, { returnedIds: [...returnedIds], notes, end })
      if (result.error) {
        setError("Couldn't save the returns. Check your connection, then try again.")
        return
      }
      setError(null)
      setSaved(snapshot(returnedIds, notes))
      toast(end ? "Session ended" : "Returns saved")
      router.refresh()
    })
  }

  if (items.length === 0) {
    return <p className="text-body text-ink-2">No items in this session.</p>
  }

  const end = { variant: "secondary", disabled: isPending, className: "flex-1", children: "End session" } as const
  return (
    <div className="space-y-3">
      <div className="flex min-h-9 items-center justify-between gap-3">
        <p className="text-label text-ink-2 tabular-nums" aria-live="polite">
          {returnedIds.size} of {items.length} back
        </p>
        {missing > 0 && (
          <Button
            variant="quiet"
            size="sm"
            onClick={() => setReturnedIds(new Set(items.map((i) => i.clothing_item_id)))}
          >
            Mark all back
          </Button>
        )}
      </div>
      <List>
        {items.map((li) => (
          <ReturnRow
            key={li.id}
            item={li}
            returned={returnedIds.has(li.clothing_item_id)}
            note={notes[li.clothing_item_id]}
            onToggle={() => toggle(li.clothing_item_id)}
            onNote={(note) => setNotes((prev) => ({ ...prev, [li.clothing_item_id]: note }))}
          />
        ))}
      </List>

      {error && (
        <div role="alert">
          <FieldError>{error}</FieldError>
        </div>
      )}

      <div className="flex gap-3 pt-1">
        {session.status === "ongoing" &&
          (missing > 0 ? (
            <ConfirmButton
              {...end}
              title={`End with ${missing} ${missing === 1 ? "item" : "items"} missing?`}
              description="Items you haven't ticked will count as missing."
              confirmLabel="End session"
              cancelLabel="Not yet"
              onConfirm={() => save(true)}
            />
          ) : (
            <Button {...end} onClick={() => save(true)} />
          ))}
        <Button onClick={() => save(false)} disabled={isPending || !changed} aria-busy={isPending} className="flex-1">
          {isPending ? "Saving…" : "Save returns"}
        </Button>
      </div>
    </div>
  )
}

interface RowProps {
  item: LaundryItem
  returned: boolean
  note: string
  onToggle: () => void
  onNote: (note: string) => void
}

function ReturnRow({ item: { clothing_item: item }, returned, note, onToggle, onNote }: RowProps) {
  const name = item?.name ?? "Unknown item"
  return (
    <li className={listItem}>
      <button
        type="button"
        role="checkbox"
        aria-checked={returned}
        onClick={onToggle}
        className="flex min-h-16 w-full items-center gap-3 px-4 py-2 text-left transition-colors active:bg-sunken"
      >
        {item && <GarmentPicture item={item} sizes="40px" className="w-10 shrink-0 rounded-sm" />}
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body font-medium">{name}</span>
          {item?.category && <span className="block text-label text-ink-2">{capitalize(item.category)}</span>}
        </span>
        <span
          className={cn(
            "flex size-6 shrink-0 items-center justify-center rounded-sm border transition-colors",
            returned ? "border-sage bg-sage text-white" : "border-line-strong bg-surface"
          )}
        >
          {returned && <Check size={16} strokeWidth={2} aria-hidden />}
        </span>
      </button>
      {returned && (
        <div className="px-4 pb-3">
          <Input
            value={note}
            onChange={(e) => onNote(e.target.value)}
            placeholder="Condition, such as a small stain"
            aria-label={`Condition of ${name}`}
          />
        </div>
      )}
    </li>
  )
}
