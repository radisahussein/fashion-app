import { OutfitFlatLay } from "@/components/outfit-log/outfit-flat-lay"
import { Rating } from "@/components/outfit-log/rating"
import { formatDay } from "@/lib/dates"
import { occasionLabel } from "@/lib/schemas/outfit-log"
import { suggest } from "@/lib/statistics/suggestions"
import { closet, logs } from "@/lib/welcome/sample"

const { wearAgain, wornALot } = suggest(closet, logs, new Set())

/** What Home suggests on the sample closet: a past outfit to wear again, picked by the app's own suggest(). */
export function TodayCard() {
  if (!wearAgain) return null
  return (
    <section aria-label="Today's suggestion" className="rounded-lg border border-line bg-surface p-4 sm:p-5">
      <p className="text-label font-medium text-ink-2">Today</p>
      <OutfitFlatLay
        items={wearAgain.items ?? []}
        label={`Outfit of ${formatDay(wearAgain.worn_date)}`}
        sizes="(min-width: 1024px) 18rem, 90vw"
        className="mt-3 max-w-60"
      />
      <h2 className="mt-3 text-heading font-semibold">Wear again</h2>
      <p className="mt-0.5 flex flex-wrap items-center gap-x-2 text-label text-ink-2">
        {[wearAgain.occasion && occasionLabel(wearAgain.occasion), `worn ${formatDay(wearAgain.worn_date)}`].filter(Boolean).join(", ")}
        <Rating value={wearAgain.rating} />
      </p>
      <p className="mt-2 text-label">{(wearAgain.items ?? []).map((item) => item.name).join(", ")}</p>
      {wornALot && (
        <p className="mt-3 text-label text-ink-2">
          You wore <strong className="font-medium text-accent">{wornALot.item.name}</strong> in {wornALot.count} of your last {wornALot.of} outfits.
        </p>
      )}
    </section>
  )
}
