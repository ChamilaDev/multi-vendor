import { Bike, Package } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { VendorDot } from '@/components/shop/VendorBadge'
import { Checkbox } from '@/components/ui/checkbox'
import { DELIVERY } from '@/data/catalog'
import { ease } from '@/lib/motion'
import type { CartGroup } from '@/lib/selectors'
import { formatRs } from '@/lib/utils'
import { useCart, type CartLine as Line } from '@/store/cart'

import { CartLine } from './CartLine'

/** Lines collapse out of the list; the rest slide up with `layout`. */
const collapse = {
  initial: { opacity: 0, height: 0 },
  animate: { opacity: 1, height: 'auto' },
  exit: { opacity: 0, height: 0 },
  transition: { duration: 0.32, ease },
}

/** One shop's card in the cart: select all from the shop, delivery estimate (Pola Fresh tonight or the hub box), lines, subtotal. */
export function ShopGroup({ group }: { group: CartGroup<Line> }) {
  const { vendor: v, lines, subtotal } = group
  const setSelected = useCart((s) => s.setSelected)
  const selected = lines.filter((l) => l.line.selected).length
  const state = selected === lines.length ? true : selected === 0 ? false : 'indeterminate'
  const freshCount = lines.filter((l) => l.product.fresh).length
  const allFresh = freshCount === lines.length
  const ids = lines.map((l) => l.product.id)

  return (
    <section aria-label={v.name} className="overflow-hidden rounded-2xl border border-line bg-surface">
      <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1.5 border-b border-line bg-paper px-4 py-3.5 sm:px-5">
        <div className="flex min-w-0 items-center gap-2.5">
          <Checkbox checked={state} onCheckedChange={() => setSelected(state !== true, ids)} aria-label={`Select all from ${v.name}`} />
          <VendorDot vendor={v} size={28} className="rounded-lg" />
          <Link to={`/shop/${v.id}`} className="truncate font-bold hover:underline">
            {v.name}
          </Link>
        </div>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold">
          {freshCount > 0 && (
            <span className="inline-flex items-center gap-1.5 text-green">
              <Bike aria-hidden="true" className="size-3.5" />
              Pola Fresh · tonight {DELIVERY.freshSlot}
            </span>
          )}
          {!allFresh && (
            <span className="inline-flex items-center gap-1.5 text-ink-2">
              <Package aria-hidden="true" className="size-3.5" />
              {freshCount > 0 ? 'Rest arrives' : 'Arrives'} {DELIVERY.boxDay}
            </span>
          )}
        </div>
      </header>

      <ul>
        <AnimatePresence initial={false}>
          {lines.map((item) => (
            <motion.li key={`${item.product.id}|${item.line.variant ?? ''}`} layout {...collapse} className="overflow-hidden border-b border-line">
              <CartLine item={item} />
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-xs text-ink-3 sm:px-5">
        <span>{freshCount > 0 ? `Packed cold at ${v.location} this afternoon` : `Ships from ${v.location} to our hub`}</span>
        <b className="text-ink">
          Shop subtotal <span className="tabular-nums">{formatRs(subtotal)}</span>
        </b>
      </div>
    </section>
  )
}
