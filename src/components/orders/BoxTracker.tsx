import { Check, Package, RotateCcw, ShoppingBag, Warehouse } from 'lucide-react'
import { motion } from 'motion/react'
import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { ProductImage } from '@/components/shop/ProductImage'
import { VendorDot } from '@/components/shop/VendorBadge'
import { Button } from '@/components/ui/button'
import { ease } from '@/lib/motion'
import { boxDay, boxLegs } from '@/lib/orders'
import type { CartGroup } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useCart } from '@/store/cart'
import { useOrders, type Order } from '@/store/orders'

/** Items of an order (or one shipment) with Return, or Buy again once delivered. */
export function OrderItems({ order, groups }: { order: Order; groups: CartGroup[] }) {
  const requestReturn = useOrders((s) => s.requestReturn)
  const add = useCart((s) => s.add)
  const delivered = order.stage === 'delivered'

  return (
    <ul className="flex flex-col gap-2.5">
      {groups.flatMap((g) =>
        g.lines.map(({ line, product: p }) => {
          const returned = order.returns.includes(p.id)
          return (
            <li key={`${p.id}|${line.variant ?? ''}`} className="flex flex-wrap items-center gap-3">
              <Link to={`/p/${p.slug}`} tabIndex={-1} aria-hidden="true">
                <ProductImage src={p.image} alt="" tone={p.tone} sizes="44px" zoom={false} className="size-11 rounded-[9px]" />
              </Link>
              <span className="flex min-w-0 flex-1 flex-col">
                <Link to={`/p/${p.slug}`} className="truncate text-sm font-semibold hover:underline">
                  {p.name}
                </Link>
                <span className="text-xs text-ink-3">
                  {g.vendor.name} · qty {line.qty}
                  {line.variant && ` · ${line.variant}`}
                </span>
              </span>
              <span className="flex items-center gap-1.5">
                {delivered && order.status !== 'return' && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      add(p.id, 1, line.variant)
                      toast.success(`${p.name} added to your cart`)
                    }}
                    aria-label={`Buy ${p.name} again`}
                  >
                    <ShoppingBag aria-hidden="true" />
                    Buy again
                  </Button>
                )}
                {returned ? (
                  <span className="inline-flex h-[34px] items-center gap-1.5 rounded-md bg-amber-soft px-3 text-[13px] font-semibold text-amber">
                    <Check aria-hidden="true" className="size-4" />
                    {order.status === 'return' ? 'Returned · refunded' : 'Return requested'}
                  </span>
                ) : (
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-label={`Return ${p.name}`}
                    onClick={() => {
                      requestReturn(order.number, p.id)
                      toast(`Return requested for ${p.name}`, {
                        description: delivered ? 'A rider collects it within 2 days. Refund on pickup.' : 'Refuse it at the door or keep it sealed. A rider collects it within 2 days.',
                      })
                    }}
                  >
                    <RotateCcw aria-hidden="true" />
                    Return
                  </Button>
                )}
              </span>
            </li>
          )
        }),
      )}
    </ul>
  )
}

/** The one-box shipment: arrival day, a leg per shop with progress, the hub, and the items. */
export function BoxTracker({ order, groups }: { order: Order; groups: CartGroup[] }) {
  const legs = boxLegs(order, groups)
  const handed = legs.filter((l) => l.done).length
  const all = handed === legs.length

  return (
    <div className="rounded-2xl border border-line bg-surface px-5 py-[22px] sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-2.5">
        <div className="flex flex-col">
          <span className="text-xs text-ink-3">One box, arriving</span>
          <span className="price text-[28px] leading-tight sm:text-[34px]">{boxDay(order)}</span>
        </div>
        <span className={cn('inline-flex h-7 items-center gap-1.5 rounded-md px-2.5 text-[13px] font-semibold', all ? 'bg-green-soft text-green' : 'bg-amber-soft text-amber')}>
          <Package aria-hidden="true" className="size-4" />
          {all ? `All ${legs.length} shops have handed over` : `${handed} of ${legs.length} ${legs.length === 1 ? 'shop has' : 'shops have'} handed over`}
        </span>
      </div>

      <div
        className="mt-[22px] grid gap-5 sm:grid-cols-2 lg:gap-0 lg:[grid-template-columns:repeat(var(--legs),minmax(0,1fr))_1.2fr]"
        style={{ '--legs': legs.length } as CSSProperties}
      >
        {legs.map((l, i) => (
          <div key={l.vendor.id} className="flex flex-col gap-2.5 lg:pr-4">
            <div className="flex items-center gap-2.5">
              <VendorDot vendor={l.vendor} size={34} className="rounded-[9px]" />
              <Link to={`/shop/${l.vendor.id}`} className="text-sm font-bold hover:underline">
                {l.vendor.name}
              </Link>
            </div>
            <div
              role="progressbar"
              aria-label={`${l.vendor.name} hand-over progress`}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-valuenow={l.progress}
              className="h-1 overflow-hidden rounded-full bg-hover"
            >
              <motion.span
                className={cn('block h-full origin-left rounded-full', l.done ? 'bg-green' : 'bg-amber')}
                initial={{ scaleX: 0 }}
                animate={{ scaleX: l.progress / 100 }}
                transition={{ duration: 1.2, delay: 0.1 * i, ease }}
              />
            </div>
            <span className={cn('text-xs font-semibold', l.done ? 'text-green' : 'text-amber')}>{l.status}</span>
            <span className="text-xs text-ink-3">{l.detail}</span>
          </div>
        ))}
        <div className="flex flex-col gap-2.5 rounded-[14px] border border-dashed border-line-2 bg-paper px-4 py-3.5 sm:col-span-2 lg:col-span-1">
          <div className="flex items-center gap-2.5">
            <Warehouse aria-hidden="true" className="size-5" />
            <b className="text-sm">Pola hub, Colombo 10</b>
          </div>
          <span className="text-xs leading-normal text-ink-2">
            {order.stage === 'delivered'
              ? 'Checked, packed into one box and delivered.'
              : `Everything is checked, packed into one box and sent out ${order.boxSpeed === 'express' ? 'tomorrow' : 'Friday'} morning.`}
          </span>
        </div>
      </div>

      <hr className="mt-[22px] mb-4 border-0 border-t-[1.5px] border-dashed border-line-2" />
      <OrderItems order={order} groups={groups} />
    </div>
  )
}
