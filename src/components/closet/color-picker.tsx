"use client"

import { useState } from "react"
import { Plus } from "lucide-react"
import { SWATCHES } from "@/lib/colors"
import { capitalize } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Chip } from "@/components/ui/chip"
import { Input } from "@/components/ui/input"

const PRESETS = Object.keys(SWATCHES)

interface Props {
  value: string[]
  onChange: (colors: string[]) => void
  /** The id of the error under the picker, when there is one. */
  errorId?: string
}

/** The named colours as swatch chips, then any custom words the item already has. */
export function ColorPicker({ value, onChange, errorId }: Props) {
  const [custom, setCustom] = useState("")

  function toggle(color: string) {
    onChange(value.includes(color) ? value.filter((c) => c !== color) : [...value, color])
  }

  function addCustom() {
    const color = custom.trim().toLowerCase()
    if (color && !value.includes(color)) onChange([...value, color])
    setCustom("")
  }

  return (
    <div className="space-y-3">
      <div role="group" aria-labelledby="colors-label" aria-describedby={errorId} className="flex flex-wrap gap-2">
        {[...PRESETS, ...value.filter((c) => !PRESETS.includes(c))].map((color) => (
          <Chip key={color} on={value.includes(color)} swatch={color} onClick={() => toggle(color)}>
            {capitalize(color)}
          </Chip>
        ))}
      </div>
      <div className="flex gap-2">
        <Input
          value={custom}
          onChange={(e) => setCustom(e.target.value)}
          placeholder="Another color"
          aria-label="Another color"
          onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustom())}
        />
        <Button type="button" variant="secondary" onClick={addCustom}>
          <Plus size={16} strokeWidth={1.75} aria-hidden />
          Add
        </Button>
      </div>
    </div>
  )
}
