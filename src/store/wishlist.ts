import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface WishlistState {
  /** Saved product ids (the heart). */
  products: string[]
  /** Followed shop (vendor) ids. */
  shops: string[]
  /** Collected coupon ids. */
  coupons: string[]
  toggleProduct: (productId: string) => void
  toggleFollow: (vendorId: string) => void
  collectCoupon: (couponId: string) => void
}

const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

export const useWishlist = create<WishlistState>()(
  persist(
    (set) => ({
      products: [],
      shops: [],
      coupons: [],
      toggleProduct: (id) => set((s) => ({ products: toggle(s.products, id) })),
      toggleFollow: (id) => set((s) => ({ shops: toggle(s.shops, id) })),
      collectCoupon: (id) => set((s) => (s.coupons.includes(id) ? s : { coupons: [...s.coupons, id] })),
    }),
    { name: 'pola-wishlist', version: 1 },
  ),
)
