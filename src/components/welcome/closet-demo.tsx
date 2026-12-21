"use client"

import { useState } from "react"
import Image from "next/image"
import { Check } from "lucide-react"
import { Button } from "@/components/ui/button"
import { ColorDot } from "@/components/ui/chip"
import { RuleList } from "@/components/lookbook/rule-list"
import { checkRules } from "@/lib/lookbook/requirements"
import { colorInsight } from "@/lib/statistics/insights"
import { calendarColumns, logColors, weekdayInitial } from "@/lib/welcome/calendar"
import { closet, logs, OFFICE_SMART } from "@/lib/welcome/sample"
import { cn } from "@/lib/utils"

const TILES = [1, 4, 3, 5, 6, 7, 8, 11, 12, 13, 15, 14].map((n) => closet[n - 1])
const PAST = calendarColumns(logs)

/**
 * The opening demo and its chart share one state: tap garments, check the rules, log the outfit and
 * today's column lands in the calendar. Everything lives in this component; nothing is sent.
 */
export function ClosetDemo({ today }: { today: React.ReactNode }) {
  const [picked, setPicked] = useState<string[]>([])
  const [logged, setLogged] = useState<string[] | null>(null)

  const items = closet.filter((item) => picked.includes(item.id))
  const rules = checkRules(items, OFFICE_SMART.requirements)
  const columns = logged ? [...PAST, { date: "today", colors: logged }] : PAST
  const insight = colorInsight(logs, PAST.length)

  const toggle = (id: string) => {
    setLogged(null)
    setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]))
  }

  return (
    <>
      <div className="grid items-start gap-4 lg:grid-cols-[18rem_minmax(0,1fr)]">
        {today}
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="text-label font-medium text-ink-2">Log today&apos;s outfit</h2>
            <p className="text-caption text-ink-2">Tap the pieces you are wearing</p>
          </div>
          <ul className="mt-3 grid grid-cols-4 gap-2 sm:grid-cols-6">
            {TILES.map((item) => {
              const on = picked.includes(item.id)
              return (
                <li key={item.id}>
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => toggle(item.id)}
                    className={cn(
                      "press relative block w-full overflow-hidden rounded-md border-2 bg-sunken",
                      on ? "border-accent" : "border-transparent",
                    )}
                  >
                    <span className="relative block aspect-[3/4]">
                      <Image src={item.photo_url!} alt="" fill sizes="(min-width: 640px) 90px, 22vw" className="object-contain" />
                    </span>
                    {on && (
                      <span className="pop-in absolute top-1 right-1 flex size-5 items-center justify-center rounded-full bg-accent text-white">
                        <Check size={12} strokeWidth={2.5} aria-hidden />
                      </span>
                    )}
                    <span className="sr-only">{item.name}</span>
                  </button>
                </li>
              )
            })}
          </ul>

          <div className="mt-4 space-y-2">
            <p className="text-label text-ink-2">{OFFICE_SMART.name} asks for:</p>
            {items.length ? (
              <RuleList rules={rules} />
            ) : (
              <p className="text-label text-ink-2">Pick a few pieces to see which rules the outfit meets.</p>
            )}
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-3">
            <Button disabled={!items.length} onClick={() => setLogged(logColors(items))}>
              Log outfit
            </Button>
            {logged && (
              <p role="status" className="text-label text-sage">
                Added to the calendar below. Nothing was saved.
              </p>
            )}
          </div>
        </div>
      </div>
      <p className="mt-2 text-caption text-ink-2">
        The closet is sample data: drawings of sixteen garments. Nothing you tap here is saved.
      </p>

      <section aria-labelledby="calendar-title" className="mt-20 grid items-center gap-8 lg:grid-cols-2">
        <div>
          <h2 id="calendar-title" className="type-display">
            Two weeks of outfits in one picture
          </h2>
          <p className="mt-3 max-w-md text-body text-ink-2">
            Each column is a day and each square a color you wore. {insight} Log an outfit above and it lands in the last column.
          </p>
        </div>
        <div className="rounded-lg border border-line bg-surface p-4 sm:p-5">
          <ol className="flex items-end justify-between gap-1" aria-label="Colors worn each day, oldest to newest">
            {columns.map((column, i) => {
              const isToday = column.date === "today"
              return (
                <li key={column.date} className="flex flex-1 flex-col items-center gap-1">
                  <ul className="flex flex-col-reverse gap-1" aria-label={column.colors.join(", ")}>
                    {column.colors.map((color, j) => (
                      <li key={j}>
                        <ColorDot color={color} className={cn("block size-4 rounded-[4px] sm:size-[1.125rem]", isToday && "pop-in")} />
                      </li>
                    ))}
                  </ul>
                  <span className={cn("mt-1 text-caption tabular-nums", isToday ? "font-semibold text-accent" : "text-ink-2")}>
                    {isToday ? "today" : weekdayInitial(column.date)}
                  </span>
                  <span className="sr-only">Day {i + 1}</span>
                </li>
              )
            })}
            {!logged && (
              <li aria-hidden className="flex flex-1 flex-col items-center gap-1">
                <span className="size-4 rounded-[4px] border border-dashed border-line-strong sm:size-[1.125rem]" />
                <span className="mt-1 text-caption text-accent">today</span>
              </li>
            )}
          </ol>
        </div>
      </section>
    </>
  )
}
