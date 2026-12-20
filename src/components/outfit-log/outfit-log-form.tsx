"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { PhotoPicker } from "@/components/ui/photo-picker"
import { ItemSelector } from "./item-selector"
import { RatingStars } from "./rating-stars"
import { RuleCheck } from "./rule-check"
import { outfitLogSchema, OCCASIONS, type OutfitLogFormValues } from "@/lib/schemas/outfit-log"
import { createOutfitLogAction, updateOutfitLogAction } from "@/app/actions/outfit-logs"
import type { ClothingItem, Lookbook, OutfitLog } from "@/types"

interface Props {
  closetItems: ClothingItem[]
  inLaundry: string[]
  ruleBooks: Pick<Lookbook, "id" | "name" | "requirements">[]
  log?: OutfitLog
  defaultDate?: string
}

export function OutfitLogForm({ closetItems, inLaundry, ruleBooks, log, defaultDate }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [photo, setPhoto] = useState<File | null>() // undefined: photo unchanged
  const [selectedItems, setSelectedItems] = useState<string[]>(
    log?.items?.map((i) => i.id) ?? []
  )
  const [serverError, setServerError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const { register, control, handleSubmit, setError, formState: { errors } } = useForm<OutfitLogFormValues>({
    resolver: zodResolver(outfitLogSchema),
    defaultValues: {
      worn_date: log?.worn_date ?? defaultDate,
      occasion: (log?.occasion ?? "") as OutfitLogFormValues["occasion"],
      rating: log?.rating ?? null,
      notes: log?.notes ?? "",
    },
  })

  function onSubmit() {
    if (!formRef.current) return
    const formData = new FormData(formRef.current)
    selectedItems.forEach((id) => formData.append("item_ids", id))
    if (photo) formData.set("photo", photo)
    if (photo === null) formData.set("remove_photo", "true")

    startTransition(async () => {
      const result = log
        ? await updateOutfitLogAction(log.id, formData)
        : await createOutfitLogAction(formData)

      if (result.error) {
        const dateError = result.error.worn_date?.[0]
        if (dateError) setError("worn_date", { message: dateError })
        else setServerError("Please fix the errors above")
        return
      }

      router.push("/outfit-log")
      router.refresh()
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-5 pb-6">
      {/* Date */}
      <div className="space-y-1.5">
        <Label htmlFor="worn_date" className="text-sm font-medium">Date *</Label>
        <Input id="worn_date" {...register("worn_date")} name="worn_date" type="date" className="rounded-xl" />
        {errors.worn_date && <p className="text-xs text-destructive">{errors.worn_date.message}</p>}
      </div>

      {/* Photo */}
      <div>
        <Label className="text-sm font-medium mb-2 block">Photo</Label>
        <PhotoPicker
          initialUrl={log?.photo_url ?? null}
          label="Add outfit photo"
          alt="Outfit preview"
          className="aspect-[4/3] max-w-[240px]"
          onChange={setPhoto}
        />
      </div>

      {/* Items from closet */}
      {closetItems.length > 0 && (
        <div className="space-y-1.5">
          <Label className="text-sm font-medium">Items worn</Label>
          <ItemSelector items={closetItems} selected={selectedItems} onChange={setSelectedItems} inLaundry={inLaundry} />
        </div>
      )}

      {ruleBooks.length > 0 && (
        <RuleCheck ruleBooks={ruleBooks} items={closetItems.filter((i) => selectedItems.includes(i.id))} />
      )}

      {/* Occasion */}
      <div className="space-y-1.5">
        <Label htmlFor="occasion" className="text-sm font-medium">Occasion</Label>
        <select
          id="occasion"
          {...register("occasion")}
          name="occasion"
          className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring capitalize"
        >
          <option value="">None</option>
          {OCCASIONS.map((o) => (
            <option key={o} value={o} className="capitalize">{o}</option>
          ))}
        </select>
      </div>

      {/* Rating */}
      <div className="space-y-1.5">
        <Label className="text-sm font-medium">Rating</Label>
        <Controller
          name="rating"
          control={control}
          render={({ field }) => (
            <>
              <input type="hidden" name="rating" value={field.value ?? ""} />
              <RatingStars value={field.value ?? null} onChange={(r) => field.onChange(r)} />
            </>
          )}
        />
      </div>

      {/* Notes */}
      <div className="space-y-1.5">
        <Label htmlFor="notes" className="text-sm font-medium">Notes</Label>
        <textarea
          id="notes"
          {...register("notes")}
          name="notes"
          placeholder="How did this outfit feel?"
          rows={3}
          className="w-full rounded-xl border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-ring resize-none"
        />
      </div>

      {serverError && <p className="text-xs text-destructive">{serverError}</p>}

      <div className="flex gap-3 pt-2">
        <Button type="button" variant="outline" className="flex-1 rounded-xl" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} className="flex-1 rounded-xl bg-primary text-primary-foreground hover:bg-primary/90">
          {isPending ? "Saving…" : log ? "Save changes" : "Log outfit"}
        </Button>
      </div>
    </form>
  )
}
