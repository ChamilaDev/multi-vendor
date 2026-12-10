import { ArrowRight, Star } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { Vendor } from '@/data/catalog'
import { productsByVendor } from '@/lib/selectors'
import { cn } from '@/lib/utils'

import { Awning } from './Awning'
import { ProductImage } from './ProductImage'

interface ShopCardProps {
  vendor: Vendor
  /** Line under the name, e.g. "Kandy · since 1987". Defaults to the location. */
  where?: string
  className?: string
}

/** Awning top, logo square, location, blurb, first 3 products, rating · sales, Visit shop. */
export function ShopCard({ vendor: v, where, className }: ShopCardProps) {
  const thumbs = productsByVendor(v.id).slice(0, 3)
  return (
    <Link
      to={`/shop/${v.id}`}
      className={cn(
        'flex flex-col overflow-hidden rounded-2xl border border-line bg-surface transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-pop',
        className,
      )}
    >
      <Awning color={v.color} />
      <div className="flex flex-1 flex-col gap-3 px-[18px] pt-2 pb-[18px]">
        <div className="flex items-center gap-3">
          <span aria-hidden="true" className="grid size-[46px] shrink-0 place-items-center rounded-[12px] font-display font-extrabold text-white" style={{ backgroundColor: v.color }}>
            {v.initials}
          </span>
          <span className="flex min-w-0 flex-col">
            <b className="truncate font-display text-lg">{v.name}</b>
            <span className="text-xs text-ink-3">{where ?? v.location}</span>
          </span>
        </div>
        {v.story && <p className="text-[13.5px] leading-normal text-ink-2">{v.story}</p>}
        <div className="mt-auto grid grid-cols-3 gap-1.5">
          {thumbs.map((p) => (
            <ProductImage key={p.id} src={p.image} alt={p.imageAlt} tone={p.tone} zoom={false} sizes="110px" className="aspect-square rounded-md" />
          ))}
          {/* Shops with fewer than 3 products keep the row: empty tone squares. */}
          {Array.from({ length: 3 - thumbs.length }, (_, i) => (
            <ProductImage key={`empty-${i}`} alt="" tone={thumbs[0]?.tone} className="aspect-square rounded-md" />
          ))}
        </div>
        <div className="flex items-center justify-between text-xs text-ink-3">
          <span className="inline-flex items-center gap-1">
            <Star aria-hidden="true" className="size-3 fill-star text-star" strokeWidth={0} />
            <b className="text-ink">{v.rating.toFixed(1)}</b>
            <span className="sr-only">out of 5</span> · {v.sales.toLocaleString('en-US')} sales
          </span>
          <span className="inline-flex items-center gap-1 font-bold text-ink">
            Visit shop
            <ArrowRight aria-hidden="true" className="size-[13px]" />
          </span>
        </div>
      </div>
    </Link>
  )
}
