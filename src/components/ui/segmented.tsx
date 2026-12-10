import * as React from "react"
import { motion } from "motion/react"

import { cn } from "@/lib/utils"
import { ease } from "@/lib/motion"

export interface SegmentedOption<T extends string> {
  value: T
  label: React.ReactNode
}

/**
 * Segmented control — DESIGN.md: on sunken, radius 10, 32px segments, active = surface pill.
 * The active pill slides between segments (transform only; still under reduced motion).
 */
function Segmented<T extends string>({
  options,
  value,
  onValueChange,
  size = "default",
  className,
  "aria-label": ariaLabel,
}: {
  options: readonly SegmentedOption<T>[]
  value: T
  onValueChange: (value: T) => void
  size?: "default" | "sm"
  className?: string
  "aria-label": string
}) {
  const id = React.useId()

  return (
    <div
      role="group"
      aria-label={ariaLabel}
      data-slot="segmented"
      className={cn(
        "inline-flex w-fit gap-0.5 rounded-lg bg-sunken p-[3px]",
        className
      )}
    >
      {options.map((option) => {
        const active = option.value === value
        return (
          <button
            key={option.value}
            type="button"
            aria-pressed={active}
            onClick={() => onValueChange(option.value)}
            className={cn(
              "relative inline-flex cursor-pointer items-center justify-center gap-1.5 rounded-md font-semibold whitespace-nowrap transition-colors duration-200",
              size === "sm" ? "h-7 px-2.5 text-[12.5px]" : "h-8 px-[13px] text-[13px]",
              active ? "text-ink" : "text-ink-3 hover:text-ink"
            )}
          >
            {active && (
              <motion.span
                layoutId={`segmented-${id}`}
                aria-hidden
                className="absolute inset-0 rounded-md bg-surface shadow-[0_1px_2px_rgb(23_21_15/0.1)]"
                transition={{ duration: 0.3, ease }}
              />
            )}
            <span className="relative">{option.label}</span>
          </button>
        )
      })}
    </div>
  )
}

export { Segmented }
