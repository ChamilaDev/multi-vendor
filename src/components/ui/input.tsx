import * as React from "react"

import { cn } from "@/lib/utils"

/** Shared field look: 46px, radius 10, line-2 border, ink focus ring. */
export const fieldClasses =
  "w-full min-w-0 rounded-lg border-[1.5px] border-line-2 bg-surface text-[15px] text-ink transition-[border-color,box-shadow] duration-200 outline-none placeholder:text-ink-3 focus-visible:border-ink focus-visible:ring-[3px] focus-visible:ring-ink/8 focus-visible:outline-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-red aria-invalid:ring-red/15"

function Input({ className, type, ...props }: React.ComponentProps<"input">) {
  return (
    <input
      type={type}
      data-slot="input"
      className={cn(
        fieldClasses,
        "h-[46px] px-3.5 file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium file:text-ink",
        className
      )}
      {...props}
    />
  )
}

export { Input }
