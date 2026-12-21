"use client"

import { useState } from "react"
import { Select } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { RuleList } from "@/components/lookbook/rule-list"
import { checkRules } from "@/lib/lookbook/requirements"
import type { ClothingItem, Lookbook } from "@/types"

interface Props {
  ruleBooks: Pick<Lookbook, "id" | "name" | "requirements">[]
  items: ClothingItem[]
}

/** Checks the picked items against one lookbook's rules, so a missing essential shows before saving. */
export function RuleCheck({ ruleBooks, items }: Props) {
  const [bookId, setBookId] = useState("")
  const book = ruleBooks.find((b) => b.id === bookId)

  return (
    <div className="space-y-1.5">
      <Label htmlFor="rule-book" optional>
        Check against a lookbook
      </Label>
      <Select id="rule-book" value={bookId} onChange={(e) => setBookId(e.target.value)}>
        <option value="">Don&apos;t check</option>
        {ruleBooks.map((b) => (
          <option key={b.id} value={b.id}>
            {b.name}
          </option>
        ))}
      </Select>
      {book && <RuleList rules={checkRules(items, book.requirements)} />}
    </div>
  )
}
