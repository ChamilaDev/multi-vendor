import { cn, formatRs } from '@/lib/utils'

interface PriceProps {
  price: number
  was?: number
  /** Font size of the price in px (card 18). */
  size?: number
  /** Put the old price beside the price instead of under it. */
  inline?: boolean
  className?: string
}

/** Bricolage price with the struck-through old price under it. */
export function Price({ price, was, size = 18, inline = false, className }: PriceProps) {
  return (
    <span className={cn('flex leading-[1.15]', inline ? 'items-baseline gap-2' : 'flex-col', className)}>
      <span className="price" style={{ fontSize: size }}>
        {formatRs(price)}
      </span>
      {was && was > price ? (
        <s className="text-xs text-ink-4">
          <span className="sr-only">was </span>
          {formatRs(was)}
        </s>
      ) : null}
    </span>
  )
}
