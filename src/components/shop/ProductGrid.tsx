import { AnimatePresence, motion } from 'motion/react'
import type { ReactNode } from 'react'
import { Link } from 'react-router-dom'

import type { Product } from '@/data/catalog'
import { ease } from '@/lib/motion'
import { cn } from '@/lib/utils'

import { AddToCartButton } from './AddToCartButton'
import { Price } from './Price'
import { ProductCard } from './ProductCard'
import { ProductImage } from './ProductImage'
import { RatingInline } from './Stars'
import { VendorBadge } from './VendorBadge'

const item = {
  initial: { opacity: 0, scale: 0.94 },
  animate: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.94 },
  transition: { duration: 0.3, ease },
}

interface ProductGridProps {
  items: Product[]
  /** Extra first cell(s), e.g. a promo card spanning 2 columns. */
  lead?: ReactNode
  className?: string
}

/** Product grid whose cards animate in, out and into place when filters change. */
export function ProductGrid({ items, lead, className }: ProductGridProps) {
  return (
    <motion.ul layout className={cn('grid grid-cols-2 gap-x-[18px] gap-y-5', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {lead && (
          <motion.li key="__lead" layout {...item} className="col-span-2">
            {lead}
          </motion.li>
        )}
        {items.map((p) => (
          <motion.li key={p.id} layout {...item}>
            <ProductCard product={p} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}

/** List view: one row per product in a card. */
export function ProductList({ items }: { items: Product[] }) {
  return (
    <motion.ul layout className="overflow-hidden rounded-2xl border border-line bg-surface">
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((p) => (
          <motion.li key={p.id} layout {...item} className="group/card flex items-center gap-3.5 border-b border-line px-3.5 py-3.5 last:border-b-0 sm:gap-[18px] sm:px-[18px]">
            <Link to={`/p/${p.slug}`} className="shrink-0 rounded-xl">
              <ProductImage src={p.image} alt={p.imageAlt} tone={p.tone} sizes="84px" className="size-[72px] rounded-xl sm:size-[84px]" />
            </Link>
            <div className="flex min-w-0 flex-1 flex-col gap-[3px]">
              <VendorBadge vendorId={p.vendorId} />
              <Link to={`/p/${p.slug}`} className="clamp-2 rounded-sm font-semibold hover:underline">
                {p.name}
              </Link>
              <RatingInline unit={p.unit} rating={p.rating} reviews={p.reviews} />
            </div>
            <div className="flex shrink-0 flex-col items-end gap-1.5">
              <Price price={p.price} was={p.was} size={19} className="items-end" />
              <AddToCartButton productId={p.id} name={p.name} />
            </div>
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}
