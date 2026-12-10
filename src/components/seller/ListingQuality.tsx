import { Check } from 'lucide-react'
import { motion } from 'motion/react'

import { ease } from '@/lib/motion'
import type { QualityCheck } from '@/lib/product-form'
import { cn } from '@/lib/utils'

/** Score with a bar (red → amber → green) and the checklist behind it. */
export function ListingQuality({ checks, score }: { checks: QualityCheck[]; score: number }) {
  const tone = score >= 80 ? 'green' : score >= 60 ? 'amber' : 'red'
  return (
    <section aria-labelledby="quality-h" className="rounded-2xl border border-line bg-surface p-[18px]">
      <div className="flex items-center justify-between">
        <h2 id="quality-h" className="text-h3">
          Listing quality
        </h2>
        <span className={cn('price text-xl', tone === 'green' ? 'text-green' : tone === 'amber' ? 'text-amber' : 'text-red')} aria-live="polite">
          {score}%
        </span>
      </div>
      <div role="progressbar" aria-label="Listing quality" aria-valuemin={0} aria-valuemax={100} aria-valuenow={score} className="mt-2.5 h-2 overflow-hidden rounded-full bg-sunken">
        <motion.span
          className={cn('block h-full origin-left rounded-full', tone === 'green' ? 'bg-green' : tone === 'amber' ? 'bg-amber' : 'bg-red')}
          initial={false}
          animate={{ scaleX: score / 100 }}
          transition={{ duration: 0.5, ease }}
        />
      </div>
      <ul className="mt-3.5 flex flex-col gap-[9px]">
        {checks.map((c) => (
          <li key={c.label} className={cn('flex items-center gap-2.5 text-sm', c.ok ? 'text-ink' : 'text-ink-3')}>
            <motion.span
              initial={false}
              animate={{ scale: c.ok ? [0.7, 1.15, 1] : 1 }}
              transition={{ duration: 0.35, ease }}
              className={cn('grid size-5 shrink-0 place-items-center rounded-full text-white transition-colors', c.ok ? 'bg-green' : 'bg-line-2')}
            >
              <Check aria-hidden="true" className="size-3" strokeWidth={3} />
            </motion.span>
            {c.label}
            <span className="sr-only">{c.ok ? ' (done)' : ' (to do)'}</span>
          </li>
        ))}
      </ul>
    </section>
  )
}
