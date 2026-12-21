"use client"

import { useRef, useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { useForm, Controller, type Resolver } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Chip } from "@/components/ui/chip"
import { FormBar } from "@/components/ui/form-bar"
import { Input, Textarea } from "@/components/ui/input"
import { FieldError, Label } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"
import { capitalize } from "@/lib/utils"
import { ItemSelector } from "@/components/outfit-log/item-selector"
import { RuleList } from "./rule-list"
import { checkRules } from "@/lib/lookbook/requirements"
import { lookbookSchema, type LookbookFormValues } from "@/lib/schemas/lookbook"
import { createLookbookAction, updateLookbookAction } from "@/app/actions/lookbooks"
import { CATEGORIES } from "@/lib/schemas/clothing"
import type { ClothingItem, Lookbook } from "@/types"

// Number inputs give strings; the live rule check compares numbers, and an empty field means no rule.
const toNumber = (value: string) => (value === "" ? undefined : Number(value))

interface Props {
  closetItems: ClothingItem[]
  lookbook?: Lookbook
}

export function LookbookForm({ closetItems, lookbook }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [selectedItems, setSelectedItems] = useState<string[]>(
    lookbook?.items?.map((i) => i.id) ?? []
  )
  const [serverError, setServerError] = useState<string | null>(null)
  const formRef = useRef<HTMLFormElement>(null)

  const { register, control, watch, handleSubmit, formState: { errors } } = useForm<LookbookFormValues>({
    resolver: zodResolver(lookbookSchema) as Resolver<LookbookFormValues>,
    defaultValues: {
      name: lookbook?.name ?? "",
      description: lookbook?.description ?? "",
      min_accessories: lookbook?.requirements.min_accessories,
      min_colors: lookbook?.requirements.min_colors,
      required_categories: lookbook?.requirements.required_categories ?? [],
    },
  })

  const watchedReqs = watch(["min_accessories", "min_colors", "required_categories"])
  const selectedClothingItems = closetItems.filter((i) => selectedItems.includes(i.id))
  const rules = checkRules(selectedClothingItems, {
    min_accessories: watchedReqs[0],
    min_colors: watchedReqs[1],
    required_categories: watchedReqs[2],
  })

  function onSubmit() {
    if (!formRef.current) return
    const formData = new FormData(formRef.current)
    selectedItems.forEach((id) => formData.append("item_ids", id))

    startTransition(async () => {
      const result = await (lookbook ? updateLookbookAction(lookbook.id, formData) : createLookbookAction(formData)).catch(() => null)

      if (!result || "error" in result) {
        setServerError("Couldn't save the lookbook. Check your connection, then try again.")
        return
      }

      toast(lookbook ? "Changes saved" : "Lookbook created")
      router.push(lookbook ? `/lookbook/${lookbook.id}` : "/lookbook")
      router.refresh()
    })
  }

  return (
    <form ref={formRef} onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-1.5">
        <Label htmlFor="name">Name</Label>
        <Input
          id="name"
          {...register("name")}
          placeholder="Summer fits"
          {...(errors.name ? { "aria-invalid": true, "aria-describedby": "name-error" } : {})}
        />
        {errors.name && <FieldError id="name-error">{errors.name.message}</FieldError>}
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="description" optional>
          Description
        </Label>
        <Textarea id="description" {...register("description")} rows={2} placeholder="What's this lookbook for?" />
      </div>

      <div className="space-y-1.5">
        <Label>Items</Label>
        <ItemSelector items={closetItems} selected={selectedItems} onChange={setSelectedItems} />
      </div>

      <fieldset className="space-y-4">
        <legend className="text-heading font-semibold">Rules</legend>
        <p className="-mt-2.5 text-label text-ink-2">What each outfit needs at least. Leave a rule empty to skip it.</p>
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1.5">
            <Label htmlFor="min_accessories">Accessories</Label>
            <Input id="min_accessories" {...register("min_accessories", { setValueAs: toNumber })} type="number" min={0} max={10} placeholder="0" />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="min_colors">Colors</Label>
            <Input id="min_colors" {...register("min_colors", { setValueAs: toNumber })} type="number" min={0} max={20} placeholder="0" />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label>Categories</Label>
          <Controller
            name="required_categories"
            control={control}
            render={({ field }) => {
              const value = field.value ?? []
              return (
                <>
                  {value.map((c) => (
                    <input key={c} type="hidden" name="required_categories" value={c} />
                  ))}
                  <div role="group" aria-label="Required categories" className="flex flex-wrap gap-2">
                    {CATEGORIES.map((cat) => {
                      const on = value.includes(cat)
                      return (
                        <Chip key={cat} on={on} onClick={() => field.onChange(on ? value.filter((c) => c !== cat) : [...value, cat])}>
                          {capitalize(cat)}
                        </Chip>
                      )
                    })}
                  </div>
                </>
              )
            }}
          />
        </div>

        {selectedItems.length > 0 && rules.length > 0 && (
          <div className="space-y-1.5">
            <p className="text-label text-ink-2">
              Checked against the {selectedItems.length} picked {selectedItems.length === 1 ? "item" : "items"}
            </p>
            <RuleList rules={rules} />
          </div>
        )}
      </fieldset>

      {serverError && (
        <div role="alert">
          <FieldError>{serverError}</FieldError>
        </div>
      )}

      <FormBar pending={isPending} count={selectedItems.length}>
        {lookbook ? "Save changes" : "Create lookbook"}
      </FormBar>
    </form>
  )
}
