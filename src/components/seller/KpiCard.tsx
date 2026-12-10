import { TrendingDown, TrendingUp } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'

import type { Kpi } from '@/data/seller'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Label, big value (ticks when the range changes) and the change line. */
export function KpiCard({ kpi }: { kpi: Kpi }) {
  const Icon = kpi.tone === 'up' ? TrendingUp : kpi.tone === 'down' ? TrendingDown : null
  return (
    <div className="flex min-w-0 flex-col gap-1.5 rounded-2xl border border-line bg-surface p-3.5 sm:p-[18px]">
      <span className="text-sm text-ink-3">{kpi.label}</span>
      <span className="relative block overflow-hidden">
        <AnimatePresence mode="popLayout" initial={false}>
          <motion.span
            key={kpi.value}
            initial={{ y: '-60%', opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: '60%', opacity: 0 }}
            transition={{ duration: 0.3, ease }}
            className="price block truncate text-[21px] leading-[1.15] min-[420px]:text-[26px] sm:text-[30px]"
          >
            {kpi.value}
          </motion.span>
        </AnimatePresence>
      </span>
      <span className={cn('inline-flex items-center gap-1 text-xs font-semibold', kpi.tone === 'up' && 'text-green', kpi.tone === 'down' && 'text-red', kpi.tone === 'muted' && 'text-ink-3')}>
        {Icon && <Icon aria-hidden="true" className="size-3.5" />}
        {kpi.delta}
      </span>
    </div>
  )
}
