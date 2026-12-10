import { Star } from 'lucide-react'

import { cn } from '@/lib/utils'

/** Five stars filled to the rating (e.g. 4.6 → four and a bit). */
export function Stars({ value, size = 14, className }: { value: number; size?: number; className?: string }) {
  return (
    <span role="img" aria-label={`${value.toFixed(1)} out of 5 stars`} className={cn('inline-flex items-center gap-px', className)}>
      {[0, 1, 2, 3, 4].map((i) => {
        const fill = Math.max(0, Math.min(1, value - i))
        return (
          <span key={i} className="relative inline-block" style={{ width: size, height: size }}>
            <Star className="absolute inset-0 fill-line-2 text-line-2" style={{ width: size, height: size }} strokeWidth={0} />
            <span className="absolute inset-y-0 left-0 overflow-hidden" style={{ width: `${fill * 100}%` }}>
              <Star className="fill-star text-star" style={{ width: size, height: size }} strokeWidth={0} />
            </span>
          </span>
        )
      })}
    </span>
  )
}

/** Card line: "250 g · ★ 4.9 (1,702)". */
export function RatingInline({ unit, rating, reviews, className }: { unit?: string; rating: number; reviews: number; className?: string }) {
  return (
    <span className={cn('text-xs text-ink-3', className)}>
      {unit && <>{unit} · </>}
      <Star aria-hidden="true" className="inline size-[11px] -translate-y-px fill-star text-star" strokeWidth={0} />
      <span className="sr-only">Rated</span> {rating.toFixed(1)}{' '}
      <span>
        ({reviews.toLocaleString('en-US')}
        <span className="sr-only"> reviews</span>)
      </span>
    </span>
  )
}
