"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Input, Select, Textarea } from "@/components/ui/input"
import { FieldError, Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { capitalize } from "@/lib/utils"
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
        else setServerError("Couldn't save the outfit. Check the fields above, then try again.")
        return
      }

      toast(log ? "Changes saved" : "Outfit logged")
      router.push("/outfit-log")
      router.refresh()
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="worn_date">Date</Label>
        <Input
          id="worn_date"
          {...register("worn_date")}
          type="date"
          {...(errors.worn_date ? { "aria-invalid": true, "aria-describedby": "worn_date-error" } : {})}
        />
        {errors.worn_date && <FieldError id="worn_date-error">{errors.worn_date.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label optional>Photo</Label>
        <PhotoPicker initialUrl={log?.photo_url ?? null} label="Add outfit photo" alt="The outfit's photo" onChange={setPhoto} />
      </div>

      {closetItems.length > 0 && (
        <div className="space-y-1.5">
          <Label>Items worn</Label>
          <ItemSelector items={closetItems} selected={selectedItems} onChange={setSelectedItems} inLaundry={inLaundry} />
        </div>
      )}

      {ruleBooks.length > 0 && (
        <RuleCheck ruleBooks={ruleBooks} items={closetItems.filter((i) => selectedItems.includes(i.id))} />
      )}

      <div className="space-y-1.5">
        <Label htmlFor="occasion" optional>
          Occasion
        </Label>
        <Select id="occasion" {...register("occasion")}>
          <option value="">None</option>
          {OCCASIONS.map((o) => (
            <option key={o} value={o}>
              {capitalize(o)}
            </option>
          ))}
        </Select>
      </div>

      <div className="space-y-1.5">
        <Label optional>Rating</Label>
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

      <div className="space-y-1.5">
        <Label htmlFor="notes" optional>
          Notes
        </Label>
        <Textarea id="notes" {...register("notes")} placeholder="How did this outfit feel?" rows={3} />
      </div>

      {serverError && (
        <div role="alert">
          <FieldError>{serverError}</FieldError>
        </div>
      )}

      <div className="flex gap-3">
        <Button type="button" variant="secondary" className="flex-1" onClick={() => router.back()}>
          Cancel
        </Button>
        <Button type="submit" disabled={isPending} aria-busy={isPending} className="flex-1">
          {isPending ? "Saving…" : log ? "Save changes" : "Log outfit"}
        </Button>
      </div>
    </form>
  )
}
