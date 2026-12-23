import * as React from "react"
import { cva } from "class-variance-authority";
import { cn } from "@/lib/utils"
import { Slot } from "radix-ui"

const buttonVariants = cva(
  "inline-flex shrink-0 items-center justify-center gap-2 rounded-lg text-[0.9375rem] font-medium whitespace-nowrap transition-[scale,background-color,color,border-color,box-shadow,opacity] duration-150 ease-out active:scale-[0.98] active:duration-100 motion-reduce:active:scale-100 outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/88 active:bg-primary/80",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/88 active:bg-destructive/80 focus-visible:ring-destructive/50",
        success: "bg-success text-success-foreground hover:bg-success/88 active:bg-success/80 focus-visible:ring-success/50",
        outline: "border border-input bg-transparent hover:border-primary/60 hover:bg-accent hover:text-accent-foreground active:bg-primary/20",
        secondary: "bg-secondary text-secondary-foreground hover:bg-foreground/12 active:bg-foreground/16",
        ghost: "hover:bg-accent hover:text-accent-foreground active:bg-primary/20",
      },
      // Compact with a mouse, at least 44px on a touch screen.
      size: {
        default: "h-10 px-4 has-[>svg]:px-3.5 pointer-coarse:h-11",
        sm: "h-9 gap-1.5 px-3 text-sm has-[>svg]:px-2.5 pointer-coarse:h-11",
        lg: "h-12 px-6 text-base has-[>svg]:px-5",
        icon: "size-10 pointer-coarse:size-11",
        "icon-sm": "size-9 pointer-coarse:size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
)

function Button({
  className,
  variant = "default",
  size = "default",
  asChild = false,
  ...props
}) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
