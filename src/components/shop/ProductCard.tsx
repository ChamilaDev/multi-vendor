import { Link } from 'react-router-dom'

import type { Product } from '@/data/catalog'
import { percentOff } from '@/lib/selectors'
import { cn } from '@/lib/utils'

import { AddToCartButton } from './AddToCartButton'
import { Price } from './Price'
import { ProductImage } from './ProductImage'
import { RatingInline } from './Stars'
import { VendorBadge } from './VendorBadge'
import { WishButton } from './WishButton'

interface ProductCardProps {
  product: Product
  /** Deals of the day: red claimed bar under the card. */
  deal?: { claimed: number; left: number }
  priority?: boolean
  sizes?: string
  className?: string
}

export function ProductCard({ product: p, deal, priority, sizes, className }: ProductCardProps) {
  const off = percentOff(p)
  const href = `/p/${p.slug}`

  return (
    <article className={cn('group/card relative flex flex-col gap-2.5', className)}>
      <Link to={href} className="block rounded-xl">
        <ProductImage
          src={p.image}
          alt={p.imageAlt}
          tone={p.tone}
          priority={priority}
          sizes={sizes}
          className="aspect-square rounded-xl"
        />
      </Link>
      {off !== null && (
        <span className="absolute top-2.5 left-2.5 inline-flex h-[22px] items-center rounded-sm bg-red px-[7px] text-[11.5px] font-bold tracking-[.01em] text-white">
          {off}% off
        </span>
      )}
      <WishButton productId={p.id} name={p.name} className="absolute top-2.5 right-2.5" />

      <div className="flex flex-col gap-1">
        <VendorBadge vendorId={p.vendorId} />
        <Link to={href} className="clamp-2 rounded-sm text-[14.5px] leading-[1.35] font-semibold hover:underline hover:decoration-1 hover:underline-offset-2">
          {p.name}
        </Link>
        <RatingInline unit={p.unit} rating={p.rating} reviews={p.reviews} />
        <div className="mt-1.5 flex min-h-[38px] items-center justify-between gap-2">
          <Price price={p.price} was={p.was} />
          <AddToCartButton productId={p.id} name={p.name} />
        </div>
      </div>

      {deal && (
        <div className="flex flex-col gap-[5px]">
          <div
            className="h-[5px] overflow-hidden rounded-[3px] bg-red-soft"
            role="progressbar"
            aria-label={`${p.name} deal claimed`}
            aria-valuenow={deal.claimed}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <span className="block h-full origin-left rounded-[3px] bg-red" style={{ width: `${deal.claimed}%` }} />
          </div>
          <span className="text-xs text-ink-3">
            {deal.claimed}% claimed · {deal.left} left
          </span>
        </div>
      )}
    </article>
  )
}
