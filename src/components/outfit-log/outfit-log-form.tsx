"use client"

import { useRef, useState, useTransition } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { FormBar } from "@/components/ui/form-bar"
import { Input, Textarea } from "@/components/ui/input"
import { FieldError, Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { formatDay } from "@/lib/dates"
import { PhotoPicker } from "@/components/ui/photo-picker"
import { ItemSelector } from "./item-selector"
import { RatingStars } from "./rating-stars"
import { RuleCheck } from "./rule-check"
import { outfitLogSchema, occasionLabel, OCCASIONS, type OutfitLogFormValues } from "@/lib/schemas/outfit-log"
import { createOutfitLogAction, updateOutfitLogAction } from "@/app/actions/outfit-logs"
import type { ClothingItem, Lookbook, OutfitLog } from "@/types"

interface Props {
  closetItems: ClothingItem[]
  inLaundry: string[]
  ruleBooks: Pick<Lookbook, "id" | "name" | "requirements">[]
  log?: OutfitLog
  /** The person's today, YYYY-MM-DD: a new log's date, and how the date reads. */
  today: string
  /** Today's outfit when one is logged: a new log then asks for its day first, since today is taken. */
  todayLogId?: string
}

export function OutfitLogForm({ closetItems, inLaundry, ruleBooks, log, today, todayLogId }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [photo, setPhoto] = useState<File | null>() // undefined: photo unchanged
  const [selectedItems, setSelectedItems] = useState<string[]>(log?.items?.map((i) => i.id) ?? [])
  const dayFirst = !log && !!todayLogId
  const [changingDate, setChangingDate] = useState(dayFirst)
  const [serverError, setServerError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const {
    register,
    control,
    watch,
    handleSubmit,
    setError,
    formState: { errors },
  } = useForm<OutfitLogFormValues>({
    resolver: zodResolver(outfitLogSchema),
    defaultValues: {
      worn_date: log?.worn_date ?? (dayFirst ? "" : today),
      occasion: (log?.occasion ?? "") as OutfitLogFormValues["occasion"],
      rating: log?.rating ?? null,
      notes: log?.notes ?? "",
    },
  })

  const wornDate = watch("worn_date")
  const showDateInput = changingDate || !!errors.worn_date

  function onSubmit() {
    if (!formRef.current) return
    const formData = new FormData(formRef.current)
    selectedItems.forEach((id) => formData.append("item_ids", id))
    if (photo) formData.set("photo", photo)
    if (photo === null) formData.set("remove_photo", "true")

    startTransition(async () => {
      const result = await (log ? updateOutfitLogAction(log.id, formData) : createOutfitLogAction(formData)).catch(() => null)

      if (!result || result.error) {
        const dateError = result?.error.worn_date?.[0]
        if (!dateError) {
          setServerError(`Couldn't save the outfit. ${result ? "Check the fields above" : "Check your connection"}, then try again.`)
          return
        }
        setChangingDate(true)
        setError("worn_date", { message: dateError }, { shouldFocus: true })
        return
      }

      toast(log ? "Changes saved" : "Outfit logged")
      router.push(log ? `/outfit-log/${log.id}` : "/outfit-log")
      router.refresh()
    })
  }

  const dateField = (
    <div className="space-y-1.5">
      <Label htmlFor={showDateInput ? "worn_date" : undefined}>Date</Label>
      {dayFirst && (
        <p className="text-label text-ink-2">
          Today is logged already. Pick the day you wore this, or{" "}
          <Link href={`/outfit-log/${todayLogId}/edit`} className="font-medium text-accent">
            change today&apos;s outfit
          </Link>
          .
        </p>
      )}
      {showDateInput ? (
        <Input
          id="worn_date"
          {...register("worn_date")}
          type="date"
          autoFocus={changingDate && !dayFirst}
          {...(errors.worn_date && { "aria-invalid": true, "aria-describedby": "worn_date-error" })}
        />
      ) : (
        <div className="flex min-h-11 items-center justify-between gap-3">
          <input type="hidden" {...register("worn_date")} />
          <p className="text-body">
            {wornDate === today
              ? `Today, ${formatDay(today)}`
              : formatDay(wornDate, wornDate.slice(0, 4) === today.slice(0, 4) ? "long" : "year")}
          </p>
          <Button type="button" variant="quiet" size="sm" onClick={() => setChangingDate(true)} aria-label="Change date">
            Change
          </Button>
        </div>
      )}
      {errors.worn_date && <FieldError id="worn_date-error">{errors.worn_date.message}</FieldError>}
    </div>
  )

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {dayFirst && dateField}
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
        <Label id="occasion-label" optional>
          Occasion
        </Label>
        <Controller
          name="occasion"
          control={control}
          render={({ field }) => (
            <div role="radiogroup" aria-labelledby="occasion-label" className="flex flex-wrap gap-2">
              <input type="hidden" name="occasion" value={field.value ?? ""} />
              {OCCASIONS.map((occasion) => (
                <Chip
                  key={occasion}
                  role="radio"
                  on={field.value === occasion}
                  onClick={() => field.onChange(field.value === occasion ? "" : occasion)}
                >
                  {occasionLabel(occasion)}
                </Chip>
              ))}
            </div>
          )}
        />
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
        <Label optional>Photo</Label>
        <PhotoPicker initialUrl={log?.photo_url ?? null} label="Add outfit photo" alt="The outfit's photo" onChange={setPhoto} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes" optional>
          Notes
        </Label>
        <Textarea id="notes" {...register("notes")} placeholder="How did this outfit feel?" rows={3} />
      </div>

      {!dayFirst && dateField}

      <FormBar pending={isPending} count={selectedItems.length} error={serverError}>
        {log ? "Save changes" : "Log outfit"}
      </FormBar>
    </form>
  )
}
