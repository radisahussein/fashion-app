import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// tailwind-merge reads unknown text-* names as colours, so without these it would drop text-label
// beside text-ink-2.
const twMerge = extendTailwindMerge({
  extend: { theme: { text: ["heading", "body", "label", "caption"] } },
})

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/** "top" to "Top": category, occasion and colour words are stored lowercase. */
export function capitalize(word: string) {
  return word.charAt(0).toUpperCase() + word.slice(1)
}
