import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const variants = cva(
  "press inline-flex shrink-0 items-center justify-center gap-2 rounded-md border border-transparent whitespace-nowrap select-none disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        primary: "bg-accent text-white hover:bg-accent/90",
        secondary: "border-line-strong bg-surface text-ink hover:bg-sunken",
        quiet: "text-accent hover:bg-accent-soft",
        danger: "text-brick hover:bg-brick-soft active:bg-brick-soft",
        destructive: "bg-brick text-white hover:bg-brick/90",
      },
      size: {
        default: "h-11 px-4 text-body font-semibold",
        sm: "h-9 px-3 text-label font-medium",
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "primary",
      size: "default",
    },
  }
)

type Variants = VariantProps<typeof variants>

/** The button's classes, merged so a caller's className replaces a default (border, padding) for links too. */
function buttonVariants({ className, ...props }: Variants & { className?: string } = {}) {
  return cn(variants(props), className)
}

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement>, Variants {}

function Button({ className, variant, size, ...props }: ButtonProps) {
  return <button className={buttonVariants({ variant, size, className })} {...props} />
}

export { Button, buttonVariants }
