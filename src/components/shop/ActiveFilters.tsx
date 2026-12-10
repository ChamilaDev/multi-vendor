import { X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import { Chip } from '@/components/ui/chip'
import { CLEAR_ALL, type ActiveChip } from '@/lib/filters'
import { pop } from '@/lib/motion'
import type { SetFilters } from '@/lib/useFilters'

/** Ink chips for each active filter; click one to remove it. */
export function ActiveFilters({ chips, set }: { chips: ActiveChip[]; set: SetFilters }) {
  if (chips.length === 0) return null
  return (
    <ul className="flex flex-wrap items-center gap-1.5" aria-label="Active filters">
      <AnimatePresence initial={false} mode="popLayout">
        {chips.map((c) => (
          <motion.li key={c.key} layout variants={pop} initial="hidden" animate="show" exit="exit">
            <Chip selected onClick={() => set(c.patch)} aria-label={`Remove filter ${c.label}`} className="h-[30px] px-3 text-[12.5px]">
              {c.label}
              <X aria-hidden="true" className="size-3.5" />
            </Chip>
          </motion.li>
        ))}
        {chips.length > 1 && (
          <motion.li key="clear" layout variants={pop} initial="hidden" animate="show" exit="exit">
            <button type="button" onClick={() => set(CLEAR_ALL)} className="h-[30px] cursor-pointer rounded-full px-2.5 text-[12.5px] font-semibold text-ink-2 underline-offset-2 hover:underline">
              Clear all
            </button>
          </motion.li>
        )}
      </AnimatePresence>
    </ul>
  )
}
