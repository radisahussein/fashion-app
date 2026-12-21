"use client"

import { useRef } from "react"
import { LogOut } from "lucide-react"
import { signOutAction } from "@/app/actions/auth"
import { Button } from "@/components/ui/button"
import { Sheet, openSheet } from "@/components/ui/sheet"

/** The phone's way to sign out: the sidebar holds it on a laptop. */
export function AccountButton({ email }: { email: string }) {
  const ref = useRef<HTMLDialogElement>(null)
  return (
    <>
      <button
        type="button"
        aria-label="Account and sign out"
        onClick={() => openSheet(ref.current)}
        className="press flex size-11 items-center justify-center rounded-full lg:hidden"
      >
        <span aria-hidden className="flex size-9 items-center justify-center rounded-full bg-sunken text-label font-semibold text-ink uppercase">
          {email.charAt(0)}
        </span>
      </button>
      <Sheet ref={ref} title="Account">
        <p className="mt-1 truncate text-body text-ink-2">Signed in as {email}</p>
        <div className="mt-6 flex flex-col gap-3">
          <form action={signOutAction}>
            <Button type="submit" variant="secondary" className="w-full">
              <LogOut size={20} strokeWidth={1.75} aria-hidden />
              Sign out
            </Button>
          </form>
          <form method="dialog">
            <Button variant="quiet" className="w-full">
              Close
            </Button>
          </form>
        </div>
      </Sheet>
    </>
  )
}
