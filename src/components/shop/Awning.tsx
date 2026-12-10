import type { CSSProperties } from 'react'

import { cn } from '@/lib/utils'

/**
 * Market-stall awning: a band of 18px stripes (shop colour / surface) with a scalloped bottom edge.
 * `band` is the height of the straight striped part above the scallops.
 */
export function Awning({ color, band = 16, className }: { color: string; band?: number; className?: string }) {
  const vars = { '--c1': color, '--c2': 'var(--surface)' } as CSSProperties
  return (
    <div aria-hidden="true" className={cn('shrink-0', className)} style={vars}>
      {band > 0 && <div style={{ height: band, background: 'repeating-linear-gradient(90deg, var(--c1) 0 18px, var(--c2) 18px 36px)' }} />}
      <div className="awning -mt-px" />
    </div>
  )
}
