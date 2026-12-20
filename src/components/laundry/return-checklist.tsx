"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import Image from "next/image"
import { CheckCircle, Circle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { saveReturnsAction } from "@/app/actions/laundry"
import type { LaundryItem, LaundrySession } from "@/types"

interface Props {
  session: LaundrySession
}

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
  const [error, setError] = useState<string | null>(null)
  const missing = items.length - returnedIds.size

  function toggle(id: string) {
    setReturnedIds((prev) => {
      const next = new Set(prev)
      next.has(id) ? next.delete(id) : next.add(id)
      return next
    })
  }

  function save(end: boolean) {
    if (end && missing > 0 && !confirm(`End the session with ${missing} item${missing === 1 ? "" : "s"} missing?`)) return
    startTransition(async () => {
      const result = await saveReturnsAction(session.id, { returnedIds: [...returnedIds], notes, end })
      setError(result.error ?? null)
      router.refresh()
    })
  }

  if (items.length === 0) {
    return <p className="text-sm text-muted-foreground">No items in this session.</p>
  }

  return (
    <div className="space-y-3">
      <div className="divide-y divide-border rounded-2xl border border-border overflow-hidden">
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
      </div>

      {error && <p className="text-xs text-destructive">{error}</p>}

      <div className="flex gap-3">
        {session.status === "ongoing" && (
          <Button variant="outline" onClick={() => save(true)} disabled={isPending} className="flex-1 rounded-xl">
            End session
          </Button>
        )}
        <Button onClick={() => save(false)} disabled={isPending} className="flex-1 rounded-xl">
          {isPending ? "Saving…" : "Save returned items"}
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
  return (
    <div>
      <button
        type="button"
        onClick={onToggle}
        aria-pressed={returned}
        className="w-full flex items-center gap-3 px-4 py-3 active:bg-muted transition-colors text-left"
      >
        <div className="w-10 h-12 rounded-lg bg-muted overflow-hidden relative shrink-0">
          {item?.photo_url ? (
            <Image src={item.photo_url} alt={item.name ?? ""} fill className="object-cover" sizes="40px" />
          ) : (
            <div className="w-full h-full flex items-center justify-center">
              <span className="text-sm text-muted-foreground/40 font-light">
                {(item?.category ?? "?").charAt(0).toUpperCase()}
              </span>
            </div>
          )}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium truncate">{item?.name ?? "Unknown item"}</p>
          {item?.category && <p className="text-xs text-muted-foreground capitalize">{item.category}</p>}
        </div>
        {returned
          ? <CheckCircle size={20} strokeWidth={1.5} className="text-secondary shrink-0" />
          : <Circle size={20} strokeWidth={1.5} className="text-muted-foreground shrink-0" />
        }
      </button>
      {returned && (
        <div className="px-4 pb-3">
          <Input
            value={note}
            onChange={(e) => onNote(e.target.value)}
            placeholder="Condition, e.g. faded or small stain"
            aria-label={`Condition of ${item?.name ?? "item"}`}
            className="rounded-xl h-9 text-sm"
          />
        </div>
      )}
    </div>
  )
}
