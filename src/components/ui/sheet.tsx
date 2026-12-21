"use client"

import { useId, useRef } from "react"
import { Button, type ButtonProps } from "@/components/ui/button"

interface SheetProps {
  ref: React.RefObject<HTMLDialogElement | null>
  title: string
  onClose?: (returnValue: string) => void
  children: React.ReactNode
}

/**
 * A native <dialog>, opened with showModal() for its focus trap and Escape. A tap on the backdrop
 * closes it too: the backdrop belongs to the dialog element, and the inner box covers the rest.
 */
export function Sheet({ ref, title, onClose, children }: SheetProps) {
  const titleId = useId()
  return (
    <dialog
      ref={ref}
      aria-labelledby={titleId}
      className="sheet"
      onClose={(e) => onClose?.(e.currentTarget.returnValue)}
      onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
    >
      <div className="px-5 pt-6 pb-[calc(1.25rem+env(safe-area-inset-bottom))] lg:p-6">
        <h2 id={titleId} className="text-heading font-semibold">
          {title}
        </h2>
        {children}
      </div>
    </dialog>
  )
}

export function openSheet(dialog: HTMLDialogElement | null) {
  if (!dialog) return
  dialog.returnValue = ""
  dialog.showModal()
}

interface ConfirmProps extends Omit<ButtonProps, "onClick"> {
  title: string
  description?: string
  confirmLabel: string
  cancelLabel?: string
  onConfirm: () => void
}

export function ConfirmButton({ title, description, confirmLabel, cancelLabel = "Keep", onConfirm, variant = "danger", ...props }: ConfirmProps) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <Button type="button" variant={variant} onClick={() => openSheet(ref.current)} {...props} />
      <Sheet ref={ref} title={title} onClose={(value) => value === "confirm" && onConfirm()}>
        {description && <p className="mt-1 text-body text-ink-2">{description}</p>}
        {/* Keep comes first so showModal focuses it; the reversed rows put the act on top on a phone. */}
        <form method="dialog" className="mt-6 flex flex-col-reverse gap-3 lg:flex-row">
          <Button value="cancel" variant="secondary" className="lg:flex-1">
            {cancelLabel}
          </Button>
          <Button value="confirm" variant="destructive" className="lg:flex-1">
            {confirmLabel}
          </Button>
        </form>
      </Sheet>
    </>
  )
}
