import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export interface DraftVariant {
  id: string
  name: string
  price: number
  stock: number
  sku: string
}

export interface ProductDraft {
  name: string
  aisle: string
  sub: string
  description: string
  price: number | null
  was: number | null
  stock: number | null
  sku: string
  /** Image paths in display order; the first is the cover. */
  photos: string[]
  variants: DraftVariant[]
  fresh: boolean
  cashOnDelivery: boolean
}

export const EMPTY_DRAFT: ProductDraft = {
  name: '',
  aisle: 'groceries',
  sub: '',
  description: '',
  price: null,
  was: null,
  stock: null,
  sku: '',
  photos: [],
  variants: [],
  fresh: false,
  cashOnDelivery: true,
}

interface SellerState {
  /** Order ids marked as packed. */
  packed: string[]
  /** Stock overrides by product name or id. */
  stock: Record<string, number>
  draft: ProductDraft
  markPacked: (orderIds: string[]) => void
  setStock: (key: string, qty: number) => void
  updateDraft: (patch: Partial<ProductDraft>) => void
  resetDraft: () => void
}

export const useSeller = create<SellerState>()(
  persist(
    (set) => ({
      packed: [],
      stock: {},
      draft: EMPTY_DRAFT,
      markPacked: (ids) => set((s) => ({ packed: [...new Set([...s.packed, ...ids])] })),
      setStock: (key, qty) => set((s) => ({ stock: { ...s.stock, [key]: Math.max(0, Math.round(qty)) } })),
      updateDraft: (patch) => set((s) => ({ draft: { ...s.draft, ...patch } })),
      resetDraft: () => set({ draft: EMPTY_DRAFT }),
    }),
    { name: 'pola-seller', version: 1 },
  ),
)
