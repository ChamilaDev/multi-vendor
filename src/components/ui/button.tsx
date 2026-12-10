import * as React from "react"
import { cva, type VariantProps } from "class-variance-authority"
import { Slot } from "radix-ui"

import { cn } from "@/lib/utils"

// DESIGN.md: 44px radius 10 (sm 34/8, lg 54/12). Press scale .97.
const buttonCva = cva(
  "inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 border-[1.5px] border-transparent font-semibold whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 select-none active:scale-[.97] disabled:pointer-events-none disabled:opacity-45 aria-invalid:border-red [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg]:stroke-[1.7] [&_svg:not([class*='size-'])]:size-[18px]",
  {
    variants: {
      variant: {
        ink: "bg-ink text-white hover:bg-ink/88",
        red: "bg-red text-white hover:bg-red-hover",
        green: "bg-green text-white hover:bg-green-hover",
        outline: "border-line-2 bg-surface text-ink hover:border-ink",
        ghost: "bg-transparent text-ink-2 hover:bg-sunken hover:text-ink",
      },
      size: {
        default: "h-11 rounded-lg px-[18px] text-[14.5px]",
        sm: "h-[34px] gap-1.5 rounded-md px-3 text-[13px] [&_svg:not([class*='size-'])]:size-4",
        lg: "h-[54px] rounded-xl px-6 text-base",
        icon: "size-10 rounded-lg [&_svg:not([class*='size-'])]:size-5",
        "icon-sm": "size-[34px] rounded-md",
      },
    },
    defaultVariants: {
      variant: "ink",
      size: "default",
    },
  }
)

/** Button classes, conflict-merged (so the variant's border colour beats the base border-transparent). */
const buttonVariants = (props?: Parameters<typeof buttonCva>[0]) => cn(buttonCva(props))

function Button({
  className,
  variant = "ink",
  size = "default",
  asChild = false,
  type,
  ...props
}: React.ComponentProps<"button"> &
  VariantProps<typeof buttonCva> & {
    asChild?: boolean
  }) {
  const Comp = asChild ? Slot.Root : "button"

  return (
    <Comp
      data-slot="button"
      data-variant={variant}
      data-size={size}
      type={asChild ? type : (type ?? "button")}
      className={buttonVariants({ variant, size, className })}
      {...props}
    />
  )
}

export { Button, buttonVariants }
