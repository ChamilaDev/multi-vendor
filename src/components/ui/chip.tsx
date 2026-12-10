import * as React from "react"

import { cn } from "@/lib/utils"

/**
 * Filter chip — DESIGN.md: 34px pill, line-2 border, selected = ink.
 * A toggle button: `selected` maps to aria-pressed.
 */
function Chip({
  className,
  selected = false,
  count,
  children,
  type = "button",
  ...props
}: React.ComponentProps<"button"> & {
  selected?: boolean
  /** Optional count shown after the label, e.g. sub-category totals */
  count?: number
}) {
  return (
    <button
      type={type}
      data-slot="chip"
      data-selected={selected || undefined}
      aria-pressed={selected}
      className={cn(
        "inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-1.5 rounded-full border-[1.5px] border-line-2 bg-surface px-[13px] text-[13.5px] font-semibold whitespace-nowrap text-ink-2 transition-colors duration-200 select-none hover:border-ink hover:text-ink disabled:pointer-events-none disabled:opacity-45 [&_svg]:shrink-0 [&_svg]:stroke-[1.7] [&_svg:not([class*='size-'])]:size-4",
        "data-[selected]:border-ink data-[selected]:bg-ink data-[selected]:text-white",
        className
      )}
      {...props}
    >
      {children}
      {count !== undefined && (
        <span
          className={cn(
            "text-[12px] font-medium tabular-nums",
            selected ? "text-white/65" : "text-ink-3"
          )}
        >
          {count.toLocaleString("en-LK")}
        </span>
      )}
    </button>
  )
}

export { Chip }
