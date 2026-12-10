import { AnimatePresence, motion } from 'motion/react'

import { FEE_RATE } from '@/data/seller'
import { ease } from '@/lib/motion'
import { earnings } from '@/lib/product-form'
import { cn, formatRs } from '@/lib/utils'

function Value({ v, className }: { v: string; className?: string }) {
  return (
    <span className="relative block overflow-hidden">
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.b key={v} initial={{ y: -10, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 10, opacity: 0 }} transition={{ duration: 0.22, ease }} className={cn('price block text-xl', className)}>
          {v}
        </motion.b>
      </AnimatePresence>
    </span>
  )
}

/** Customer pays · Pola fee (8%) · You earn, live from the price. */
export function EarningsStrip({ price }: { price: number | null }) {
  const e = earnings(price)
  return (
    <dl aria-live="polite" className="grid overflow-hidden rounded-xl bg-paper sm:grid-cols-3">
      <div className="flex flex-col gap-0.5 px-4 py-3.5">
        <dt className="text-xs text-ink-3">Customer pays</dt>
        <dd>
          <Value v={formatRs(e.price)} />
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 border-dashed border-line-2 px-4 py-3.5 max-sm:border-t sm:border-l">
        <dt className="text-xs text-ink-3">Pola fee · {Math.round(FEE_RATE * 100)}%</dt>
        <dd>
          <Value v={`− ${formatRs(e.fee)}`} />
        </dd>
      </div>
      <div className="flex flex-col gap-0.5 border-dashed border-line-2 bg-green-soft px-4 py-3.5 max-sm:border-t sm:border-l">
        <dt className="text-xs text-green">You earn</dt>
        <dd>
          <Value v={formatRs(e.earn)} className="text-green" />
        </dd>
      </div>
    </dl>
  )
}
