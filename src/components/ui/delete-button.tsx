"use client"

import { useTransition } from "react"
import { useRouter } from "next/navigation"
import { Trash2 } from "lucide-react"

interface Props {
  id: string
  action: (id: string) => Promise<unknown>
  confirmText: string
  label: string
  redirectTo: string
}

export function DeleteButton({ id, action, confirmText, label, redirectTo }: Props) {
  const router = useRouter()
  const [isPending, startTransition] = useTransition()

  function handleDelete() {
    if (!confirm(confirmText)) return
    startTransition(async () => {
      await action(id)
      router.push(redirectTo)
      router.refresh()
    })
  }

  return (
    <button onClick={handleDelete} disabled={isPending} className="text-destructive disabled:opacity-50" aria-label={label}>
      <Trash2 size={18} strokeWidth={1.5} />
    </button>
  )
}
