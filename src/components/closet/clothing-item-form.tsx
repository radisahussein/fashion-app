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
import { ColorPicker } from "./color-picker"
import { clothingItemSchema, CATEGORIES, type ClothingItemFormValues } from "@/lib/schemas/clothing"
import { createClothingItemAction, updateClothingItemAction } from "@/app/actions/clothing"
import type { ClothingItem } from "@/types"

interface Props {
  item?: ClothingItem
}

export function ClothingItemForm({ item }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [photo, setPhoto] = useState<File | null>() // undefined: photo unchanged
  const [serverError, setServerError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<ClothingItemFormValues>({
    resolver: zodResolver(clothingItemSchema),
    defaultValues: {
      name: item?.name ?? "",
      category: item?.category ?? "top",
      colors: item?.colors ?? [],
      brand: item?.brand ?? "",
      size: item?.size ?? "",
      date_purchased: item?.date_purchased ?? "",
      notes: item?.notes ?? "",
      is_active: item?.is_active ?? true,
    },
  })

  function onSubmit() {
    if (!formRef.current) return
    const formData = new FormData(formRef.current)
    if (photo) formData.set("photo", photo)
    if (photo === null) formData.set("remove_photo", "true")

    startTransition(async () => {
      const result = item
        ? await updateClothingItemAction(item.id, formData)
        : await createClothingItemAction(formData)

      if ("error" in result) {
        setServerError("Couldn't save the item. Check the fields above, then try again.")
        return
      }

      toast(item ? "Changes saved" : "Item added")
      router.push("/closet")
      router.refresh()
    })
  }

  const invalid = (field: keyof ClothingItemFormValues) =>
    errors[field] ? { "aria-invalid": true, "aria-describedby": `${field}-error` } : {}

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label optional>Photo</Label>
        <PhotoPicker initialUrl={item?.photo_url ?? null} label="Add photo" alt="The item's photo" onChange={setPhoto} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input id="name" {...register("name")} placeholder="White linen shirt" {...invalid("name")} />
        {errors.name && <FieldError id="name-error">{errors.name.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="category">Category</Label>
        <Select id="category" {...register("category")} {...invalid("category")}>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {capitalize(cat)}
            </option>
          ))}
        </Select>
        {errors.category && <FieldError id="category-error">{errors.category.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label>Colors</Label>
        <Controller
          name="colors"
          control={control}
          render={({ field }) => (
            <>
              {/* hidden inputs so formData picks up colors */}
              {field.value.map((c) => (
                <input key={c} type="hidden" name="colors" value={c} />
              ))}
              <ColorPicker value={field.value} onChange={field.onChange} />
            </>
          )}
        />
        {errors.colors && <FieldError>{errors.colors.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="brand" optional>
          Brand or store
        </Label>
        <Input id="brand" {...register("brand")} placeholder="Uniqlo" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="size" optional>
          Size
        </Label>
        <Input id="size" {...register("size")} placeholder="M / 32 / EU 42" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="date_purchased" optional>
          Date purchased
        </Label>
        <Input id="date_purchased" {...register("date_purchased")} type="date" />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="notes" optional>
          Notes
        </Label>
        <Textarea id="notes" {...register("notes")} placeholder="Fit, care, where it came from" rows={3} />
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
          {isPending ? "Saving…" : item ? "Save changes" : "Add item"}
        </Button>
      </div>
    </form>
  )
}
