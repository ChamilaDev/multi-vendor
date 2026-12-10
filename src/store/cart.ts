import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { COUPONS, DEMO_CART, SAVED_FOR_LATER } from '@/data/catalog'

export interface CartLine {
  productId: string
  qty: number
  variant?: string
  selected: boolean
}

interface CartState {
  lines: CartLine[]
  /** Product ids saved for later (below the cart). */
  saved: string[]
  /** Applied coupon code, e.g. "POLA300". */
  coupon: string | null
  /** Goes up on every add; the header badge bumps when it changes. */
  bump: number

  add: (productId: string, qty?: number, variant?: string) => void
  setQty: (productId: string, qty: number, variant?: string) => void
  remove: (productId: string, variant?: string) => void
  toggleSelect: (productId: string, variant?: string) => void
  /** Select or clear every line, or only one shop's lines when productIds is given. */
  setSelected: (selected: boolean, productIds?: string[]) => void
  saveForLater: (productId: string, variant?: string) => void
  moveToCart: (productId: string) => void
  removeSaved: (productId: string) => void
  /** Returns true when the code exists. */
  applyCoupon: (code: string) => boolean
  removeCoupon: () => void
  /** Empties the selected lines (after an order is placed). */
  clearSelected: () => void
  /** Back to the demo cart (DEMO_CART + SAVED_FOR_LATER). */
  reset: () => void
}

const same = (l: CartLine, productId: string, variant?: string) =>
  l.productId === productId && (l.variant ?? '') === (variant ?? '')

const seedLines = (): CartLine[] => DEMO_CART.map((l) => ({ ...l, selected: true }))

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: seedLines(),
      saved: [...SAVED_FOR_LATER],
      coupon: null,
      bump: 0,

      add: (productId, qty = 1, variant) =>
        set((s) => {
          const exists = s.lines.some((l) => same(l, productId, variant))
          const lines = exists
            ? s.lines.map((l) => (same(l, productId, variant) ? { ...l, qty: l.qty + qty } : l))
            : [...s.lines, { productId, qty, variant, selected: true }]
          return { lines, bump: s.bump + 1 }
        }),

      setQty: (productId, qty, variant) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => !same(l, productId, variant))
              : s.lines.map((l) => (same(l, productId, variant) ? { ...l, qty } : l)),
        })),

      remove: (productId, variant) =>
        set((s) => ({ lines: s.lines.filter((l) => !same(l, productId, variant)) })),

      toggleSelect: (productId, variant) =>
        set((s) => ({
          lines: s.lines.map((l) => (same(l, productId, variant) ? { ...l, selected: !l.selected } : l)),
        })),

      setSelected: (selected, productIds) =>
        set((s) => ({
          lines: s.lines.map((l) => (!productIds || productIds.includes(l.productId) ? { ...l, selected } : l)),
        })),

      saveForLater: (productId, variant) =>
        set((s) => ({
          lines: s.lines.filter((l) => !same(l, productId, variant)),
          saved: s.saved.includes(productId) ? s.saved : [productId, ...s.saved],
        })),

      moveToCart: (productId) => {
        set((s) => ({ saved: s.saved.filter((id) => id !== productId) }))
        get().add(productId)
      },

      removeSaved: (productId) => set((s) => ({ saved: s.saved.filter((id) => id !== productId) })),

      applyCoupon: (code) => {
        const c = code.trim().toUpperCase()
        if (!COUPONS[c]) return false
        set({ coupon: c })
        return true
      },

      removeCoupon: () => set({ coupon: null }),

      clearSelected: () => set((s) => ({ lines: s.lines.filter((l) => !l.selected), coupon: null })),

      reset: () => set({ lines: seedLines(), saved: [...SAVED_FOR_LATER], coupon: null }),
    }),
    {
      name: 'pola-cart',
      version: 1,
      // The bump counter is UI-only; don't restore it.
      partialize: ({ lines, saved, coupon }) => ({ lines, saved, coupon }),
    },
  ),
)

/** Total number of items (sum of quantities) for the header badge. */
export const useCartCount = () => useCart((s) => s.lines.reduce((n, l) => n + l.qty, 0))

/** Quantity of one product (all variants) in the cart. */
export const useQtyInCart = (productId: string, variant?: string) =>
  useCart((s) => s.lines.find((l) => same(l, productId, variant))?.qty ?? 0)
