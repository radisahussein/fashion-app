"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { ConfirmButton } from "@/components/ui/sheet"
import { FieldError } from "@/components/ui/label"
import { toast } from "@/components/ui/toast"

interface Props {
  id: string
  /** A delete action; a result with an error key, or a throw such as a dropped connection, means it failed. */
  action: (id: string) => Promise<object>
  /** The button and the dialog's act, such as "Delete item". */
  label: string
  /** The dialog's title, such as "Delete this item?" */
  question: string
  description?: string
  /** The toast afterwards, such as "Item deleted". */
  done: string
  redirectTo: string
}

/** The last thing on a detail page: a brick text button that asks in a dialog before it deletes. */
export function DeleteButton({ id, action, label, question, description, done, redirectTo }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()
  const [failed, setFailed] = useState(false)

  function remove() {
    startTransition(async () => {
      const failed = await action(id).then((result) => "error" in result, () => true)
      setFailed(failed)
      if (failed) return
      toast(done)
      router.push(redirectTo)
      router.refresh()
    })
  }

  return (
    <div className="border-t border-line pt-4">
      <ConfirmButton
        title={question}
        description={description}
        confirmLabel={label}
        onConfirm={remove}
        disabled={isPending}
        aria-busy={isPending}
        className="-ml-4"
      >
        {isPending ? "Deleting…" : label}
      </ConfirmButton>
      {failed && (
        <div role="alert" className="mt-2">
          <FieldError>Couldn&apos;t delete. Check your connection, then try again.</FieldError>
        </div>
      )}
    </div>
  )
}
