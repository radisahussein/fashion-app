"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { FormBar } from "@/components/ui/form-bar"
import { Input, Textarea } from "@/components/ui/input"
import { FieldError, Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { ItemSelector } from "@/components/outfit-log/item-selector"
import { createLaundrySessionAction } from "@/app/actions/laundry"
import type { ClothingItem } from "@/types"

interface Props {
  availableItems: ClothingItem[]
  today: string
}

export function LaundrySessionForm({ availableItems, today }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [selectedItems, setSelectedItems] = useState<string[]>([])
  const [error, setError] = useState<{ message: string; field?: string } | null>(null)
  const formRef = useRef<HTMLFormElement>(null)
  const pickupError = error?.field === "end_date"

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!formRef.current) return
    const fd = new FormData(formRef.current)
    selectedItems.forEach((id) => fd.append("item_ids", id))

    startTransition(async () => {
      const result = await createLaundrySessionAction(fd).catch(() => null)
      if (!result || result.error) {
        setError({
          message: result?.error ?? "Couldn't start the session. Check your connection, then try again.",
          field: result?.field,
        })
        // Focus scrolls the field into view: on a laptop the button sits far below the pickup date.
        if (result?.field) formRef.current?.querySelector<HTMLInputElement>(`#${result.field}`)?.focus()
        return
      }
      toast("Session started")
      router.push(`/laundry/${result.id}`)
      router.refresh()
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="location_name">Location</Label>
        <Input id="location_name" name="location_name" placeholder="Laundromat on Main St" required />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="start_date">Drop-off</Label>
          <Input id="start_date" name="start_date" type="date" defaultValue={today} required />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="end_date" optional>
            Pickup
          </Label>
          <Input
            id="end_date"
            name="end_date"
            type="date"
            {...(pickupError && { "aria-invalid": true, "aria-describedby": "end_date-error" })}
          />
        </div>
      </div>
      {pickupError && (
        <div role="alert" className="-mt-4">
          <FieldError id="end_date-error">{error.message}</FieldError>
        </div>
      )}

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="price" optional>
            Price
          </Label>
          <Input id="price" name="price" type="number" inputMode="decimal" min={0} step="0.01" placeholder="0.00" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="weight_kg" optional>
            Weight (kg)
          </Label>
          <Input id="weight_kg" name="weight_kg" type="number" inputMode="decimal" min={0} step="0.1" placeholder="0.0" />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes" optional>
          Notes
        </Label>
        <Textarea id="notes" name="notes" rows={2} placeholder="Anything to ask for at pickup" />
      </div>

      <div className="space-y-1.5">
        <Label>Items</Label>
        {availableItems.length === 0 ? (
          <p className="text-body text-ink-2">Every item is already at the laundry.</p>
        ) : (
          <ItemSelector items={availableItems} selected={selectedItems} onChange={setSelectedItems} />
        )}
      </div>

      <FormBar
        pending={isPending}
        pendingLabel="Starting…"
        count={selectedItems.length}
        error={pickupError ? null : error?.message}
      >
        Start session
      </FormBar>
    </form>
  )
}
