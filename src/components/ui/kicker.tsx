import type { ComponentProps } from "react"

import { cn } from "@/lib/utils"

/** Mono uppercase label with an 18px rule before it (DESIGN.md "Kicker"). */
function Kicker({ className, ...props }: ComponentProps<"span">) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-2 font-mono text-[11.5px] tracking-[.06em] text-ink-3 uppercase before:h-[1.5px] before:w-[18px] before:bg-current before:content-['']",
        className
      )}
      {...props}
    />
  )
}

export { Kicker }
