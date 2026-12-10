import { Check, PackageCheck, Printer } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { SELLER } from '@/data/catalog'
import { ORDERS_TO_SHIP, type ShipOrder } from '@/data/seller'
import { pop } from '@/lib/motion'
import { productById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useSeller, useToShip } from '@/store/seller'

const SHOW = 5

const itemsLabel = (o: ShipOrder) =>
  o.lines
    .map((l) => {
      const name = productById(l.productId)?.name ?? l.productId
      return l.qty > 1 ? `${name} ×${l.qty}` : name
    })
    .join(', ')

/** Today's orders: select rows, Mark packed one by one or in bulk; the waiting count goes down. */
export function OrdersToShip({ id }: { id?: string }) {
  const packed = useSeller((s) => s.packed)
  const markPacked = useSeller((s) => s.markPacked)
  const toShip = useToShip()
  const [all, setAll] = useState(false)
  const [sel, setSel] = useState<string[]>([])

  const rows = all ? ORDERS_TO_SHIP : ORDERS_TO_SHIP.slice(0, SHOW)
  const open = rows.filter((o) => !packed.includes(o.id))
  const chosen = sel.filter((x) => !packed.includes(x))
  const headState = open.length > 0 && open.every((o) => chosen.includes(o.id)) ? true : chosen.length ? 'indeterminate' : false

  const pack = (ids: string[]) => {
    markPacked(ids)
    setSel((s) => s.filter((x) => !ids.includes(x)))
    const left = toShip - ids.length
    toast.success(ids.length === 1 ? `${ids[0]} packed` : `${ids.length} orders packed`, {
      description: left > 0 ? `${left} still to pack before the ${SELLER.pickupTime} pickup.` : `Everything is ready for the ${SELLER.pickupTime} pickup.`,
    })
  }

  return (
    <section id={id} aria-labelledby="ship-h" className="scroll-mt-20 overflow-hidden rounded-2xl border border-line bg-surface">
      <div className="flex flex-wrap items-center justify-between gap-2.5 border-b border-line px-5 py-3.5">
        <div className="flex items-center gap-2.5">
          <h2 id="ship-h" className="text-h3">
            Orders to ship
          </h2>
          <span aria-live="polite" className={cn('inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold', toShip ? 'bg-red-soft text-red' : 'bg-green-soft text-green')}>
            {toShip ? `${toShip} waiting` : 'All packed'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <AnimatePresence>
            {chosen.length > 0 && (
              <motion.span key="bulk" variants={pop} initial="hidden" animate="show" exit="exit">
                <Button size="sm" onClick={() => pack(chosen)}>
                  <PackageCheck aria-hidden="true" />
                  Mark {chosen.length} packed
                </Button>
              </motion.span>
            )}
          </AnimatePresence>
          <Button variant="outline" size="sm" onClick={() => toast.success('Labels sent to the printer', { description: `${toShip} courier labels for the ${SELLER.pickupTime} pickup.` })}>
            <Printer aria-hidden="true" />
            Print labels
          </Button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[760px] text-left text-sm">
          <caption className="sr-only">Orders to pack before the {SELLER.pickupTime} courier pickup</caption>
          <thead className="bg-paper text-xs text-ink-3">
            <tr>
              <th scope="col" className="w-12 px-5 py-2.5">
                <Checkbox
                  checked={headState}
                  disabled={open.length === 0}
                  onCheckedChange={() => setSel(headState === true ? [] : open.map((o) => o.id))}
                  aria-label="Select all orders shown"
                />
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Order
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Items
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Customer
              </th>
              <th scope="col" className="py-2.5 pr-3 text-right font-semibold">
                Total
              </th>
              <th scope="col" className="py-2.5 pr-3 font-semibold">
                Pickup
              </th>
              <th scope="col" className="w-[130px] py-2.5 pr-5 font-semibold">
                Status
              </th>
            </tr>
          </thead>
          <tbody>
            {rows.map((o) => {
              const done = packed.includes(o.id)
              const on = chosen.includes(o.id)
              return (
                <tr key={o.id} className={cn('border-t border-line transition-colors', on && 'bg-paper', done && 'text-ink-3')}>
                  <td className="px-5 py-3">
                    <Checkbox
                      checked={on}
                      disabled={done}
                      onCheckedChange={() => setSel((s) => (s.includes(o.id) ? s.filter((x) => x !== o.id) : [...s, o.id]))}
                      aria-label={`Select order ${o.id}`}
                    />
                  </td>
                  <th scope="row" className="py-3 pr-3 font-normal">
                    <span className="flex flex-col">
                      <b className={cn('text-sm', !done && 'text-ink')}>{o.id}</b>
                      <span className="text-xs text-ink-3">{o.time}</span>
                    </span>
                  </th>
                  <td className="max-w-[300px] py-3 pr-3">{itemsLabel(o)}</td>
                  <td className="py-3 pr-3 text-ink-2">{o.customer}</td>
                  <td className="py-3 pr-3 text-right font-semibold tabular-nums">{formatRs(o.total)}</td>
                  <td className="py-3 pr-3">{SELLER.pickupTime}</td>
                  <td className="py-3 pr-5">
                    <AnimatePresence mode="wait" initial={false}>
                      {done ? (
                        <motion.span key="done" variants={pop} initial="hidden" animate="show" className="inline-flex h-[34px] items-center gap-1.5 rounded-md bg-green-soft px-2.5 text-[13px] font-semibold text-green">
                          <Check aria-hidden="true" className="size-4" />
                          Packed
                        </motion.span>
                      ) : (
                        <motion.span key="open" variants={pop} initial="hidden" animate="show" exit="exit" className="inline-block">
                          <Button variant="outline" size="sm" onClick={() => pack([o.id])} aria-label={`Mark ${o.id} packed`}>
                            Mark packed
                          </Button>
                        </motion.span>
                      )}
                    </AnimatePresence>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
      <div className="flex items-center justify-between gap-3 border-t border-line px-5 py-3 text-xs text-ink-3">
        <span>
          Showing {rows.length} of {ORDERS_TO_SHIP.length} · courier pickup at {SELLER.pickupTime}
        </span>
        <Button variant="ghost" size="sm" onClick={() => setAll((a) => !a)} aria-expanded={all}>
          {all ? 'Show fewer' : `Show all ${ORDERS_TO_SHIP.length}`}
        </Button>
      </div>
    </section>
  )
}
