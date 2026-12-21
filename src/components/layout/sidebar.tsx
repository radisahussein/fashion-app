import { Suspense } from "react"
import Link from "next/link"
import { LogOut, Plus } from "lucide-react"
import { signOutAction } from "@/app/actions/auth"
import { getEmail } from "@/lib/supabase/server"
import { buttonVariants } from "@/components/ui/button"
import { SideNav } from "@/components/layout/nav"

/** The laptop frame. The email streams in its own boundary so it never holds up navigation. */
export function Sidebar() {
  return (
    <aside className="sticky top-0 hidden h-dvh flex-col gap-6 border-r border-line px-4 py-8 lg:flex">
      <p className="type-title px-3">Wardrobe</p>
      <Link href="/outfit-log/new" className={buttonVariants()}>
        <Plus size={20} strokeWidth={1.75} aria-hidden />
        Log today&apos;s outfit
      </Link>
      <SideNav />
      <div className="mt-auto space-y-1 border-t border-line pt-4">
        <Suspense fallback={<p className="h-5" />}>
          <Email />
        </Suspense>
        <form action={signOutAction}>
          <button type="submit" className="flex h-10 w-full items-center gap-3 rounded-md px-3 text-label font-medium text-ink-2 transition-colors hover:bg-sunken hover:text-ink">
            <LogOut size={20} strokeWidth={1.75} aria-hidden />
            Sign out
          </button>
        </form>
      </div>
    </aside>
  )
}

async function Email() {
  return <p className="truncate px-3 text-caption text-ink-2">{await getEmail()}</p>
}
