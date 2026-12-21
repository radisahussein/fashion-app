"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { BookOpen, CalendarDays, ChartColumn, House, Shirt, WashingMachine } from "lucide-react"
import { activeHref, isFormRoute } from "@/lib/nav"
import { cn } from "@/lib/utils"

const NAV = [
  { href: "/", label: "Home", icon: House },
  { href: "/closet", label: "Closet", icon: Shirt },
  { href: "/outfit-log", label: "Log", icon: CalendarDays },
  { href: "/lookbook", label: "Lookbook", icon: BookOpen },
  { href: "/laundry", label: "Laundry", icon: WashingMachine },
  { href: "/statistics", label: "Statistics", icon: ChartColumn },
]
const TABS = NAV.slice(0, 5)

/** The phone's five tabs; Statistics is reached from Home and the Log header. */
export function TabBar() {
  const pathname = usePathname()
  if (isFormRoute(pathname)) return null
  const active = activeHref(pathname, TABS.map((t) => t.href))
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-40 border-t border-line bg-surface/92 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      <ul className="flex">
        {TABS.map(({ href, label, icon: Icon }) => {
          const on = href === active
          return (
            <li key={href} className="flex-1">
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn("flex h-14 flex-col items-center justify-center gap-0.5 text-caption font-medium", on ? "text-accent" : "text-ink-2")}
              >
                <span className={cn("flex h-7 w-12 items-center justify-center rounded-full transition-colors", on && "bg-accent-soft")}>
                  <Icon size={20} strokeWidth={1.75} aria-hidden />
                </span>
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

export function SideNav() {
  const active = activeHref(usePathname(), NAV.map((n) => n.href))
  return (
    <nav aria-label="Main">
      <ul className="space-y-0.5">
        {NAV.map(({ href, label, icon: Icon }) => {
          const on = href === active
          return (
            <li key={href}>
              <Link
                href={href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "flex h-10 items-center gap-3 rounded-md px-3 text-label font-medium transition-colors",
                  on ? "bg-accent-soft text-accent" : "text-ink-2 hover:bg-sunken hover:text-ink"
                )}
              >
                <Icon size={20} strokeWidth={1.75} aria-hidden />
                {label}
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
