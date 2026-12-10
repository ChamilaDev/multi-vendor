import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { DEMO_CART, DEMO_ORDER } from '@/data/catalog'

export interface OrderLine {
  productId: string
  qty: number
  variant?: string
}

export type Order = typeof DEMO_ORDER & {
  lines: OrderLine[]
  status: 'active' | 'past' | 'return'
}

const seed: Order = { ...DEMO_ORDER, lines: DEMO_CART.map((l) => ({ ...l })), status: 'active' }

interface OrdersState {
  orders: Order[]
  /** Newest first. */
  placeOrder: (order: Order) => void
}

export const useOrders = create<OrdersState>()(
  persist(
    (set) => ({
      orders: [seed],
      placeOrder: (order) => set((s) => ({ orders: [order, ...s.orders.filter((o) => o.number !== order.number)] })),
    }),
    { name: 'pola-orders', version: 1 },
  ),
)
