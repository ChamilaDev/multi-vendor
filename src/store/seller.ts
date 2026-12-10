import { create } from 'zustand'
import { persist } from 'zustand/middleware'

import { SELLER } from '@/data/catalog'

/** Numbers are null while the field is empty. */
export interface DraftVariant {
  size: string
  price: number | null
  stock: number | null
}

export interface ProductDraft {
  name: string
  aisle: string
  category: string
  brand: string
  description: string
  tags: string[]
  /** Image paths or data URLs in display order; the first is the cover. */
  photos: string[]
  hasSizes: boolean
  variants: DraftVariant[]
  /** Price and stock when the product has no sizes. */
  price: number | null
  stock: number | null
  was: number | null
  weight: string
  showInAisle: boolean
  cashOnDelivery: boolean
  promo: boolean
}

/** The add-product form starts from the reference's example listing. */
export const SAMPLE_DRAFT: ProductDraft = {
  name: 'Roasted Jaffna curry powder',
  aisle: 'groceries',
  category: 'Spices & curry powders',
  brand: 'Kandy Spice Co.',
  description:
    'A dark, smoky Jaffna-style blend. Coriander, cumin, fennel and dried red chilli, dry-roasted separately and ground in small batches.',
  tags: ['curry powder', 'jaffna', 'roasted', 'hot'],
  photos: ['/images/products/curry.jpg', '/images/products/chilli.jpg', '/images/scenes/spice-roasting.jpg'],
  hasSizes: true,
  variants: [
    { size: '100 g', price: 360, stock: 140 },
    { size: '250 g', price: 790, stock: 96 },
    { size: '500 g', price: 1450, stock: 40 },
  ],
  price: 360,
  stock: 140,
  was: null,
  weight: '0.3 kg',
  showInAisle: true,
  cashOnDelivery: true,
  promo: false,
}

interface SellerState {
  /** Orders-to-ship ids marked packed. */
  packed: string[]
  /** Stock counts after "Update stock", by low-stock row name. */
  stock: Record<string, number>
  /** Replies to reviews, by review id. */
  replies: Record<string, string>
  draft: ProductDraft
  /** ISO time of the last save, null if never saved. */
  draftSavedAt: string | null
  published: boolean
  markPacked: (orderIds: string[]) => void
  setStock: (updates: Record<string, number>) => void
  reply: (reviewId: string, text: string) => void
  saveDraft: (draft: ProductDraft) => void
  publish: (draft: ProductDraft) => void
  resetDraft: () => void
}

export const useSeller = create<SellerState>()(
  persist(
    (set) => ({
      packed: [],
      stock: {},
      replies: {},
      draft: SAMPLE_DRAFT,
      draftSavedAt: null,
      published: false,
      markPacked: (ids) => set((s) => ({ packed: [...new Set([...s.packed, ...ids])] })),
      setStock: (updates) => set((s) => ({ stock: { ...s.stock, ...updates } })),
      reply: (id, text) => set((s) => ({ replies: { ...s.replies, [id]: text } })),
      saveDraft: (draft) => set({ draft, draftSavedAt: new Date().toISOString() }),
      publish: (draft) => set({ draft, draftSavedAt: new Date().toISOString(), published: true }),
      resetDraft: () => set({ draft: SAMPLE_DRAFT, draftSavedAt: null, published: false }),
    }),
    {
      name: 'pola-seller',
      version: 2,
      // v1 had a different draft shape; keep packed orders, start the draft again.
      migrate: (old) => {
        const o = (old ?? {}) as Partial<SellerState>
        return { packed: o.packed ?? [], stock: {}, replies: {}, draft: SAMPLE_DRAFT, draftSavedAt: null, published: false } as unknown as SellerState
      },
    },
  ),
)

/** Orders still waiting to be packed for today's pickup. */
export const useToShip = () => useSeller((s) => Math.max(0, SELLER.toShip - s.packed.length))
