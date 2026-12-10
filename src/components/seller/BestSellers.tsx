import { motion } from 'motion/react'

import { SELLER } from '@/data/catalog'
import { ease, inView } from '@/lib/motion'
import { vendorById } from '@/lib/selectors'

const color = vendorById(SELLER.vendorId)?.color
const top = Math.max(...SELLER.bestSellers.map((b) => b.sold))

/** Ranked list with bars relative to the best seller; bars grow when they scroll into view. */
export function BestSellers() {
  return (
    <section aria-labelledby="best-h" className="rounded-2xl border border-line bg-surface px-5 py-[18px]">
      <h2 id="best-h" className="text-h3">
        Best sellers this week
      </h2>
      <ol className="mt-3.5 flex flex-col gap-3">
        {SELLER.bestSellers.map((b, i) => (
          <li key={b.name} className="flex items-center gap-3">
            <span className="price w-[18px] text-ink-3">{i + 1}</span>
            <span className="flex min-w-0 flex-1 flex-col gap-1">
              <span className="flex justify-between gap-2 text-sm">
                <span className="truncate font-semibold">{b.name}</span>
                <span className="shrink-0 text-ink-2 tabular-nums">{b.sold} sold</span>
              </span>
              <span aria-hidden="true" className="h-1 overflow-hidden rounded-full bg-hover">
                <motion.span
                  className="block h-full origin-left rounded-full"
                  style={{ backgroundColor: color, width: `${(b.sold / top) * 100}%` }}
                  initial={{ scaleX: 0 }}
                  whileInView={{ scaleX: 1 }}
                  viewport={inView}
                  transition={{ duration: 0.8, delay: 0.06 * i, ease }}
                />
              </span>
            </span>
          </li>
        ))}
      </ol>
    </section>
  )
}
