"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Chip } from "@/components/ui/chip"
import { FormBar } from "@/components/ui/form-bar"
import { Input, Textarea } from "@/components/ui/input"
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
      const result = await (item ? updateClothingItemAction(item.id, formData) : createClothingItemAction(formData)).catch(() => null)

      if (!result || "error" in result) {
        setServerError("Couldn't save the item. Check your connection, then try again.")
        return
      }

      toast(item ? "Changes saved" : "Item added")
      router.push(item ? `/closet/${item.id}` : "/closet")
      router.refresh()
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label optional>Photo</Label>
        <PhotoPicker initialUrl={item?.photo_url ?? null} label="Add photo" alt="The item's photo" onChange={setPhoto} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="White linen shirt"
          {...(errors.name && { "aria-invalid": true, "aria-describedby": "name-error" })}
        />
        {errors.name && <FieldError id="name-error">{errors.name.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label id="category-label">Category</Label>
        <Controller
          name="category"
          control={control}
          render={({ field }) => (
            <div role="radiogroup" aria-labelledby="category-label" className="flex flex-wrap gap-2">
              <input type="hidden" name="category" value={field.value} />
              {CATEGORIES.map((category) => (
                <Chip key={category} role="radio" on={field.value === category} onClick={() => field.onChange(category)}>
                  {capitalize(category)}
                </Chip>
              ))}
            </div>
          )}
        />
      </div>

      <div className="space-y-1.5">
        <Label id="colors-label">Colors</Label>
        <Controller
          name="colors"
          control={control}
          render={({ field }) => (
            <>
              {field.value.map((c) => (
                <input key={c} type="hidden" name="colors" value={c} />
              ))}
              <ColorPicker value={field.value} onChange={field.onChange} errorId={errors.colors && "colors-error"} />
            </>
          )}
        />
        {errors.colors && <FieldError id="colors-error">{errors.colors.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="brand" optional>
          Brand or store
        </Label>
        <Input id="brand" {...register("brand")} placeholder="Uniqlo" />
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label htmlFor="size" optional>
            Size
          </Label>
          <Input id="size" {...register("size")} placeholder="M / 32 / EU 42" />
        </div>
        <div className="space-y-1.5">
          <Label htmlFor="date_purchased" optional>
            Purchased
          </Label>
          <Input id="date_purchased" {...register("date_purchased")} type="date" />
        </div>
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

      <FormBar pending={isPending}>{item ? "Save changes" : "Add item"}</FormBar>
    </form>
  )
}
