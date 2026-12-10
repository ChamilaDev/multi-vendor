import { motion, useReducedMotion } from 'motion/react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { SHOPPER } from '@/data/catalog'
import { ease } from '@/lib/motion'
import { addressById, boxDay, numberWord, orderMeta, splitShipments } from '@/lib/orders'
import { vendorById, productById } from '@/lib/selectors'
import { formatRs } from '@/lib/utils'
import type { Order } from '@/store/orders'

/** Green circle whose check mark draws itself. */
function DrawnCheck() {
  const reduce = useReducedMotion()
  return (
    <svg viewBox="0 0 88 88" className="size-[88px]" aria-hidden="true">
      <motion.circle
        cx="44"
        cy="44"
        r="40"
        className="fill-green-soft stroke-green"
        strokeWidth="3"
        initial={reduce ? false : { pathLength: 0, opacity: 0 }}
        animate={{ pathLength: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease }}
      />
      <motion.path
        d="M27 45.5 L39 57 L62 33"
        fill="none"
        className="stroke-green"
        strokeWidth="5.5"
        strokeLinecap="round"
        strokeLinejoin="round"
        initial={reduce ? false : { pathLength: 0 }}
        animate={{ pathLength: 1 }}
        transition={{ duration: 0.45, delay: 0.5, ease }}
      />
    </svg>
  )
}

/** Shown in /checkout after Place order: drawn check, order number, the two-part delivery message. */
export function OrderSuccess({ order }: { order: Order }) {
  const { shops } = orderMeta(order)
  const { fresh, box } = splitShipments(order.lines)
  const first = SHOPPER.name.split(' ')[0]
  const oneShop = shops === 1 ? vendorById(productById(order.lines[0].productId)?.vendorId ?? '')?.name : undefined
  const slot = order.freshSlot?.replace(' · ', ', ').replace(/^Today/, 'today').replace(/^Tomorrow/, 'tomorrow')
  const day = boxDay(order)

  const message =
    fresh.length && box.length
      ? `Fresh items arrive ${slot}. The rest comes together in one box ${order.boxSpeed === 'express' ? day.toLowerCase() : `on ${day}`}.`
      : fresh.length
        ? `Everything is Pola Fresh, so it arrives ${slot}.`
        : `It all comes together in one box ${order.boxSpeed === 'express' ? day.toLowerCase() : `on ${day}`}.`

  const step = (delay: number) => ({ initial: { opacity: 0, y: 16 }, animate: { opacity: 1, y: 0 }, transition: { duration: 0.6, delay, ease } })

  return (
    <div className="wrap flex flex-col items-center gap-4 pt-16 pb-24 text-center md:pt-20">
      <DrawnCheck />
      <motion.span {...step(0.1)} className="font-mono text-sm text-ink-3">
        Order {order.number}
      </motion.span>
      <motion.h1 {...step(0.2)} className="max-w-[760px] text-d2">
        Thank you, {first}.
        <br />
        {oneShop ? `${oneShop} is packing your order.` : `${numberWord(shops)} shops are packing your order.`}
      </motion.h1>
      <motion.p {...step(0.3)} className="max-w-[540px] text-[17px] text-ink-2">
        {message} We’ll text you at each step.
      </motion.p>
      <motion.p {...step(0.35)} className="text-sm text-ink-3">
        {formatRs(order.total)} · to {addressById(order.addressId).label}, {addressById(order.addressId).line}
        {order.giftNote && ' · packed as a gift'}
      </motion.p>
      <motion.div {...step(0.4)} className="mt-2 flex flex-wrap justify-center gap-2.5">
        <Link to={`/orders?order=${order.number}`} className={buttonVariants({ variant: 'ink', size: 'lg' })}>
          Track your order
        </Link>
        <Link to="/" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Keep shopping
        </Link>
      </motion.div>
    </div>
  )
}

export default OrderSuccess
