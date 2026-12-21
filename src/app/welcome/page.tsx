import type { Metadata } from "next"
import Link from "next/link"
import { ClosetDemo } from "@/components/welcome/closet-demo"
import { LaundryDemo } from "@/components/welcome/laundry-demo"
import { TodayCard } from "@/components/welcome/today-card"
import { RequestForm } from "@/components/welcome/request-form"
import { GarmentPicture } from "@/components/closet/garment-tile"
import { buttonVariants } from "@/components/ui/button"
import { countWears } from "@/lib/statistics/wear-counts"
import { closet, logs } from "@/lib/welcome/sample"

export const metadata: Metadata = {
  title: "Wardrobe: what should I wear today?",
  description: "A journal for your closet. It remembers what you wore, suggests what to wear again and checks that everything comes back from the laundry.",
}

const MOST_WORN = countWears(closet, logs).slice(0, 5)

export default function WelcomePage() {
  const most = MOST_WORN[0]

  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-grid items-center justify-between px-5 py-4 lg:px-8">
        <span className="type-title">Wardrobe</span>
        <nav aria-label="Page" className="flex items-center gap-1 text-label">
          <a href="#account" className="press rounded-md px-3 py-2 text-ink-2 hover:text-ink">
            Get an account
          </a>
          <Link href="/login" className="press rounded-md px-3 py-2 font-medium text-accent hover:bg-accent-soft">
            Sign in
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-grid px-5 pb-16 lg:px-8">
        <section className="pt-8 pb-12 sm:pt-12">
          <h1 className="type-display max-w-xl text-[2.5rem] leading-[2.75rem] sm:text-[3.5rem] sm:leading-[3.75rem]">What should I wear today?</h1>
          <p className="mt-4 max-w-xl text-body text-ink-2">
            Wardrobe is a journal for your closet. It remembers what you wore, suggests what to wear again, and checks that everything comes
            back from the laundry. Try it below with a sample closet.
          </p>
          <div className="mt-8">
            <ClosetDemo today={<TodayCard />} />
          </div>
        </section>

        <section aria-labelledby="worn-title" className="mt-20 grid items-center gap-8 lg:grid-cols-2">
          <div className="rounded-lg border border-line bg-surface p-4 sm:p-5 lg:order-first">
            <h2 className="text-label font-medium text-ink-2">Most worn in the sample fortnight</h2>
            <ol className="mt-3 space-y-3">
              {MOST_WORN.map(({ item, count }) => (
                <li key={item.id} className="flex items-center gap-3">
                  <GarmentPicture item={item} sizes="36px" className="w-9 shrink-0 rounded-sm" />
                  <div className="min-w-0 flex-1">
                    <div className="flex justify-between gap-2 text-label">
                      <span className="truncate">{item.name}</span>
                      <span className="shrink-0 tabular-nums text-ink-2">{count} times</span>
                    </div>
                    <div className="mt-1.5 h-2 overflow-hidden rounded-full bg-sunken" aria-hidden>
                      <div className="h-full rounded-full bg-ink" style={{ width: `${(count / most.count) * 100}%` }} />
                    </div>
                  </div>
                </li>
              ))}
            </ol>
          </div>
          <div>
            <h2 id="worn-title" className="type-display">
              The pieces you reach for, and the ones you forget
            </h2>
            <p className="mt-3 max-w-md text-body text-ink-2">
              {most.item.name} went out {most.count} times in two weeks. Home puts the pieces you have not worn in a while in front of you, so
              the ones you forget get a turn.
            </p>
          </div>
        </section>

        <section aria-labelledby="laundry-title" className="mt-20 grid items-center gap-8 lg:grid-cols-2">
          <div>
            <h2 id="laundry-title" className="type-display">
              Nothing goes missing at the laundry
            </h2>
            <p className="mt-3 max-w-md text-body text-ink-2">
              Note what you drop off. When it comes back, tick each piece. Anything still unticked when you end the session is marked
              missing.
            </p>
          </div>
          <LaundryDemo />
        </section>

        <section id="account" aria-labelledby="account-title" className="mt-20 grid scroll-mt-8 gap-8 lg:grid-cols-2">
          <div>
            <h2 id="account-title" className="type-display">
              Keep your own closet
            </h2>
            <p className="mt-3 max-w-md text-body text-ink-2">
              Wardrobe is a small personal project, so accounts are added by hand. Leave your name and email and you will hear back when yours
              is ready.
            </p>
          </div>
          <div className="max-w-form">
            <RequestForm />
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-grid flex-wrap gap-x-8 gap-y-2 px-5 py-6 text-caption text-ink-2 lg:px-8">
          <p>
            <strong className="font-semibold text-ink">Wardrobe</strong> is a small personal project, made for one to five people.
          </p>
          <p>Built with Next.js and Supabase.</p>
          <p>The clothes are drawings made for the demo.</p>
          <p>
            Also by the same maker: <span className="text-ink">Ceki</span>, <span className="text-ink">Jeopardy Host</span> and{" "}
            <span className="text-ink">Cheap Eats Bali</span>.
          </p>
          <Link href="/login" className={buttonVariants({ variant: "quiet", size: "sm", className: "-my-2" })}>
            Sign in
          </Link>
        </div>
        <div className="mx-auto flex max-w-grid flex-wrap gap-x-6 gap-y-2 border-t border-line px-5 py-4 text-caption text-ink-2 lg:px-8">
          <p>© {new Date().getFullYear()} Radisa Rachmadi</p>
          <a href="mailto:radisahrachmadi@gmail.com" className="underline-offset-2 hover:underline">
            radisahrachmadi@gmail.com
          </a>
          <a href="https://github.com/radisahussein" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
            GitHub
          </a>
          <a href="https://www.linkedin.com/in/radisarachmadi" rel="noopener noreferrer" className="underline-offset-2 hover:underline">
            LinkedIn
          </a>
        </div>
      </footer>
    </div>
  )
}
