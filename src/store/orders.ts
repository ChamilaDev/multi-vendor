import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { DEMO_CART, DEMO_ORDER, SHOPPER } from '@/data/catalog'
import { cartTotals } from '@/lib/selectors'

export interface OrderLine {
  productId: string
  qty: number
  variant?: string
}

export type PayMethod = 'card' | 'cod' | 'later' | 'bank'

export interface Order {
  number: string
  /** ISO date-time. */
  placedAt: string
  /** Which list the order sits in: Active / Past / Returns. */
  status: 'active' | 'past' | 'return'
  /**
   * Tracking: `packing` just after checkout, `out` while the fresh rider is on the way (the demo order),
   * `delivered` for past orders.
   */
  stage: 'packing' | 'out' | 'delivered'
  lines: OrderLine[]
  subtotal: number
  delivery: number
  discount: number
  total: number
  paidBy: PayMethod
  addressId: string
  /** Pola Fresh slot, e.g. "Today · 5–7 pm" (only when the order has fresh items). */
  freshSlot?: string
  boxSpeed: 'standard' | 'express'
  giftNote?: string
  /** Product ids with a return requested. */
  returns: string[]
}

const at = (iso: string) => new Date(iso).toISOString()
const todayAt = (h: number, m: number) => {
  const d = new Date()
  d.setHours(h, m, 0, 0)
  return d.toISOString()
}

function fromLines(lines: OrderLine[]) {
  const t = cartTotals(lines)
  return { lines, subtotal: t.subtotal, delivery: t.delivery, discount: 0, total: t.total }
}

/** The demo order (DEMO_ORDER, Rs 14,440) plus three past orders whose totals come from catalog prices. */
const seed = (): Order[] => [
  {
    number: DEMO_ORDER.number,
    placedAt: todayAt(11, 42),
    status: 'active',
    stage: 'out',
    ...fromLines(DEMO_CART.map((l) => ({ ...l }))),
    paidBy: 'card',
    addressId: SHOPPER.addresses[0].id,
    freshSlot: `Today · ${DEMO_ORDER.freshShipment.slot}`,
    boxSpeed: 'standard',
    returns: [],
  },
  {
    number: 'PL-26-40211',
    placedAt: at('2026-12-02T09:15:00+05:30'),
    status: 'past',
    stage: 'delivered',
    ...fromLines([
      { productId: 'rice', qty: 2 },
      { productId: 'dhal', qty: 1 },
      { productId: 'tea', qty: 2 },
    ]),
    paidBy: 'cod',
    addressId: 'home',
    boxSpeed: 'standard',
    returns: [],
  },
  {
    number: 'PL-26-38870',
    placedAt: at('2026-11-24T20:05:00+05:30'),
    status: 'past',
    stage: 'delivered',
    ...fromLines([{ productId: 'serum', qty: 1 }]),
    paidBy: 'card',
    addressId: 'home',
    boxSpeed: 'standard',
    returns: [],
  },
  {
    number: 'PL-26-37702',
    placedAt: at('2026-11-15T13:30:00+05:30'),
    status: 'return',
    stage: 'delivered',
    ...fromLines([{ productId: 'dress', qty: 1 }]),
    paidBy: 'later',
    addressId: 'office',
    boxSpeed: 'standard',
    returns: ['dress'],
  },
]

interface OrdersState {
  /** Newest first. */
  orders: Order[]
  placeOrder: (order: Order) => void
  requestReturn: (number: string, productId: string) => void
  reset: () => void
}

export const useOrders = create<OrdersState>()(
  persist(
    (set) => ({
      orders: seed(),
      placeOrder: (order) => set((s) => ({ orders: [order, ...s.orders.filter((o) => o.number !== order.number)] })),
      requestReturn: (number, productId) =>
        set((s) => ({
          orders: s.orders.map((o) => (o.number === number && !o.returns.includes(productId) ? { ...o, returns: [...o.returns, productId] } : o)),
        })),
      reset: () => set({ orders: seed() }),
    }),
    {
      name: 'pola-orders',
      version: 2,
      // v1 stored DEMO_ORDER-shaped orders; start again from the seed.
      migrate: () => ({ orders: seed() }) as unknown as OrdersState,
    },
  ),
)

/** A new order number in the PL-26-xxxxx series. */
export const newOrderNumber = () => `PL-26-${String(42000 + Math.floor(Math.random() * 57000)).padStart(5, '0')}`
