import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { useRef, useState, type KeyboardEvent } from 'react'

import { Segmented } from '@/components/ui/segmented'
import { SELLER } from '@/data/catalog'
import { ease } from '@/lib/motion'
import { vendorById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'

type Metric = 'revenue' | 'orders'

/** Today is Thursday in the demo week. */
const TODAY = 3
/** The highlighted bar uses the shop's own colour (data colour). */
const SHOP_COLOR = vendorById(SELLER.vendorId)?.color

/**
 * Seven bars from SELLER.week. Revenue / Orders toggle; bars grow in and resize on toggle.
 * Each bar is a button (arrow keys move between them); the tooltip follows hover, focus or click.
 */
export function SalesChart({ className }: { className?: string }) {
  const reduce = useReducedMotion()
  const [metric, setMetric] = useState<Metric>('revenue')
  const best = SELLER.week.reduce((b, d, i, all) => (d.revenue > all[b].revenue ? i : b), 0)
  const [active, setActive] = useState(best)
  const refs = useRef<(HTMLButtonElement | null)[]>([])

  const max = Math.max(...SELLER.week.map((d) => d[metric]))
  const label = (d: (typeof SELLER.week)[number]) => (metric === 'revenue' ? formatRs(d.revenue) : `${d.orders} orders`)
  const sub = (d: (typeof SELLER.week)[number]) => (metric === 'revenue' ? `${d.orders} orders` : formatRs(d.revenue))

  const onKey = (e: KeyboardEvent, i: number) => {
    const n = SELLER.week.length
    const next = e.key === 'ArrowRight' ? (i + 1) % n : e.key === 'ArrowLeft' ? (i - 1 + n) % n : e.key === 'Home' ? 0 : e.key === 'End' ? n - 1 : null
    if (next === null) return
    e.preventDefault()
    setActive(next)
    refs.current[next]?.focus()
  }

  return (
    <section aria-labelledby="sales-h" className={cn('rounded-2xl border border-line bg-surface px-[22px] py-5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-col">
          <h2 id="sales-h" className="text-h3">
            Sales this week
          </h2>
          <span className="text-xs text-ink-3">Hover or use the arrow keys for each day</span>
        </div>
        <Segmented
          aria-label="Chart shows"
          size="sm"
          value={metric}
          onValueChange={setMetric}
          options={[
            { value: 'revenue', label: 'Revenue' },
            { value: 'orders', label: 'Orders' },
          ]}
        />
      </div>

      <div role="group" aria-label={`${metric === 'revenue' ? 'Revenue' : 'Orders'} by day`} className="relative mt-1 flex h-[272px] items-end pt-11 gap-2 border-b border-line pb-1 sm:gap-3.5">
        {SELLER.week.map((d, i) => {
          const on = i === active
          const pct = (d[metric] / max) * 100
          return (
            <button
              key={d.day}
              ref={(el) => {
                refs.current[i] = el
              }}
              type="button"
              tabIndex={on ? 0 : -1}
              aria-label={`${d.day}: ${formatRs(d.revenue)}, ${d.orders} orders`}
              aria-pressed={on}
              onMouseEnter={() => setActive(i)}
              onFocus={() => setActive(i)}
              onClick={() => setActive(i)}
              onKeyDown={(e) => onKey(e, i)}
              className="relative flex h-full flex-1 cursor-pointer flex-col items-center justify-end rounded-lg focus-visible:outline-offset-4"
            >
              <AnimatePresence>
                {on && (
                  <motion.span
                    key={metric}
                    initial={{ opacity: 0, y: 4, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, transition: { duration: 0.1 } }}
                    transition={{ duration: 0.2, ease }}
                    aria-hidden="true"
                    className="pointer-events-none absolute z-10 flex flex-col items-center rounded-[9px] bg-ink px-2.5 py-[7px] whitespace-nowrap text-white"
                    style={{ bottom: `calc(${pct * 0.92}% + 12px)` }}
                  >
                    <b className="text-sm">{label(d)}</b>
                    <span className="text-xs text-night-muted">{sub(d)}</span>
                  </motion.span>
                )}
              </AnimatePresence>
              <motion.span
                aria-hidden="true"
                className="block w-full max-w-14 origin-bottom rounded-t-lg rounded-b-[3px] bg-ink transition-colors duration-200"
                initial={reduce ? false : { scaleY: 0 }}
                animate={{ scaleY: 1, height: `${pct * 0.92}%` }}
                transition={{ scaleY: { duration: 0.6, delay: 0.05 * i, ease }, height: { duration: 0.45, ease } }}
                style={{ height: `${pct * 0.92}%`, backgroundColor: on ? SHOP_COLOR : undefined }}
              />
            </button>
          )
        })}
      </div>
      <div aria-hidden="true" className="mt-2 flex gap-2 sm:gap-3.5">
        {SELLER.week.map((d, i) => (
          <span key={d.day} className={cn('flex-1 text-center text-xs text-ink-3', i === active && 'font-bold text-ink', i === TODAY && 'underline decoration-dotted underline-offset-4')}>
            {d.day}
          </span>
        ))}
      </div>
    </section>
  )
}
