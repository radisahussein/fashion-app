"use client"

import { useState } from "react"
import { CheckCircle } from "lucide-react"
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
      <Label htmlFor="rule-book" className="text-sm font-medium">Check against lookbook rules</Label>
      <select
        id="rule-book"
        value={bookId}
        onChange={(e) => setBookId(e.target.value)}
        className="w-full h-10 rounded-xl border border-input bg-background px-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
      >
        <option value="">Don&apos;t check</option>
        {ruleBooks.map((b) => (
          <option key={b.id} value={b.id}>{b.name}</option>
        ))}
      </select>
      {book && violations.length === 0 && (
        <p className="flex items-center gap-2 text-xs text-secondary">
          <CheckCircle size={14} strokeWidth={1.5} />
          Meets every rule of {book.name}
        </p>
      )}
      <RequirementViolations violations={violations} />
    </div>
  )
}
