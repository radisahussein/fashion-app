"use client"

import { useState } from "react"
import { CircleCheck } from "lucide-react"
import { Select } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RequirementViolations } from "@/components/lookbook/requirement-violations"
import { validateLookbookRequirements } from "@/lib/lookbook/requirements"
import type { ClothingItem, Lookbook } from "@/types"

interface Props {
  ruleBooks: Pick<Lookbook, "id" | "name" | "requirements">[]
  items: ClothingItem[]
}

/** Checks the picked items against one lookbook's rules, so a missing essential shows before saving. */
export function RuleCheck({ ruleBooks, items }: Props) {
  const [bookId, setBookId] = useState("")
  const book = ruleBooks.find((b) => b.id === bookId)
  const violations = book ? validateLookbookRequirements(items, book.requirements) : []

  return (
    <div className="space-y-1.5">
      <Label htmlFor="rule-book" optional>
        Check against lookbook rules
      </Label>
      <Select id="rule-book" value={bookId} onChange={(e) => setBookId(e.target.value)}>
        <option value="">Don&apos;t check</option>
        {ruleBooks.map((b) => (
          <option key={b.id} value={b.id}>{b.name}</option>
        ))}
      </Select>
      {book && violations.length === 0 && (
        <p className="flex items-center gap-1.5 text-label text-sage">
          <CircleCheck size={16} strokeWidth={1.75} aria-hidden />
          Meets every rule of {book.name}
        </p>
      )}
      <RequirementViolations violations={violations} />
    </div>
  )
}
