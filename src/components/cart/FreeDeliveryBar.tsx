import { Truck } from 'lucide-react'
import { motion } from 'motion/react'

import { DELIVERY } from '@/data/catalog'
import { ease } from '@/lib/motion'
import { cn, formatRs } from '@/lib/utils'

/** Green progress towards free delivery; the message flips once the selected subtotal reaches Rs 5,000. */
export function FreeDeliveryBar({ subtotal, className }: { subtotal: number; className?: string }) {
  const free = subtotal >= DELIVERY.freeOver
  const pct = Math.min(100, Math.round((subtotal / DELIVERY.freeOver) * 100))
  return (
    <div className={cn('flex flex-col gap-2.5 rounded-2xl border border-line bg-surface px-5 py-4', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 text-sm">
        <p aria-live="polite" className="inline-flex items-center gap-2">
          <Truck aria-hidden="true" className={cn('size-[18px] shrink-0', free ? 'text-green' : 'text-ink-2')} />
          {free ? (
            <b className="text-green">You’ve got free delivery on this order.</b>
          ) : (
            <span>
              Add <b>{formatRs(DELIVERY.freeOver - subtotal)}</b> more for free delivery
            </span>
          )}
        </p>
        <span className="text-xs text-ink-3">Free over {formatRs(DELIVERY.freeOver)}</span>
      </div>
      <div
        role="progressbar"
        aria-label="Progress to free delivery"
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={pct}
        className="h-2 overflow-hidden rounded-full bg-sunken"
      >
        <motion.span className="block h-full origin-left rounded-full bg-green" initial={false} animate={{ scaleX: pct / 100 }} transition={{ duration: 0.5, ease }} />
      </div>
    </div>
  )
}
