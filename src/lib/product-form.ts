import { z } from 'zod'

import { FEE_RATE, MAX_PHOTOS, NAME_MAX } from '@/data/seller'
import type { ProductDraft } from '@/store/seller'

/** Empty input → null; otherwise whole rupees / units (non-digits dropped). */
export const toNumber = (v: unknown) => {
  if (v === '' || v === null || v === undefined) return null
  const n = Number(String(v).replace(/[^\d]/g, ''))
  return Number.isFinite(n) ? n : null
}

const nullableNumber = z.number().int().nullable()

export const productSchema = z
  .object({
    name: z.string().trim().min(3, 'Give the product a name of 3 characters or more.').max(NAME_MAX, `Keep the name under ${NAME_MAX} characters.`),
    aisle: z.string().min(1, 'Pick an aisle.'),
    category: z.string().min(1, 'Pick a category.'),
    brand: z.string().trim().min(2, 'Add the brand, or your shop name.'),
    description: z.string().trim().min(40, 'Write at least 40 characters so shoppers know what they’re buying.').max(2000),
    tags: z.array(z.string()).max(8, 'Up to 8 tags.'),
    photos: z.array(z.string()).min(1, 'Add at least one photo. The first one is the cover.').max(MAX_PHOTOS),
    hasSizes: z.boolean(),
    variants: z.array(z.object({ size: z.string(), price: nullableNumber, stock: nullableNumber })),
    price: nullableNumber,
    stock: nullableNumber,
    was: nullableNumber,
    weight: z.string().trim().min(1, 'Add the shipping weight, for example 0.3 kg.'),
    showInAisle: z.boolean(),
    cashOnDelivery: z.boolean(),
    promo: z.boolean(),
  })
  .superRefine((d, ctx) => {
    if (d.hasSizes) {
      if (d.variants.length === 0) ctx.addIssue({ code: 'custom', path: ['variants'], message: 'Add at least one size, or turn sizes off.' })
      const seen = new Set<string>()
      d.variants.forEach((v, i) => {
        const size = v.size.trim().toLowerCase()
        if (!size) ctx.addIssue({ code: 'custom', path: ['variants', i, 'size'], message: 'Name the size.' })
        else if (seen.has(size)) ctx.addIssue({ code: 'custom', path: ['variants', i, 'size'], message: 'This size is listed twice.' })
        seen.add(size)
        if (v.price === null || v.price < 10) ctx.addIssue({ code: 'custom', path: ['variants', i, 'price'], message: v.price === null ? 'Enter a price.' : 'At least Rs 10.' })
        if (v.stock === null) ctx.addIssue({ code: 'custom', path: ['variants', i, 'stock'], message: 'Enter the stock.' })
      })
    } else {
      if (d.price === null || d.price < 10) ctx.addIssue({ code: 'custom', path: ['price'], message: 'Enter a price of at least Rs 10.' })
      if (d.stock === null) ctx.addIssue({ code: 'custom', path: ['stock'], message: 'Enter how many you have.' })
    }
    const base = basePrice(d)
    if (d.was !== null && base !== null && d.was <= base) ctx.addIssue({ code: 'custom', path: ['was'], message: 'The was price must be higher than the price.' })
  })

export type ProductForm = z.infer<typeof productSchema>

/** Price shoppers see: the smallest size's price, or the single price. */
export function basePrice(d: Pick<ProductDraft, 'hasSizes' | 'variants' | 'price'>) {
  if (!d.hasSizes) return d.price
  const prices = d.variants.map((v) => v.price).filter((p): p is number => p !== null && p > 0)
  return prices.length ? Math.min(...prices) : null
}

export function earnings(price: number | null) {
  const p = price ?? 0
  const fee = Math.round(p * FEE_RATE)
  return { price: p, fee, earn: p - fee }
}

/** KS-JCP-250G: shop initials, initials of the last three words of the name, size. */
export function sku(shopInitials: string, name: string, size: string) {
  const words = name.match(/[A-Za-z0-9]+/g) ?? []
  const code = words.slice(-3).map((w) => w[0].toUpperCase()).join('') || 'NEW'
  const s = size.replace(/\s+/g, '').toUpperCase() || 'ONE'
  return `${shopInitials}-${code}-${s}`
}

const SIZE_STEPS = ['50 g', '100 g', '250 g', '500 g', '1 kg', '2 kg', '5 kg']
/** The next size up from the largest one listed (100 g, 250 g, 500 g → 1 kg), else the first unused one. */
export function nextSize(used: string[]) {
  const taken = new Set(used.map((u) => u.trim().toLowerCase()))
  const largest = Math.max(-1, ...SIZE_STEPS.map((s, i) => (taken.has(s) ? i : -1)))
  return SIZE_STEPS.slice(largest + 1).find((s) => !taken.has(s)) ?? SIZE_STEPS.find((s) => !taken.has(s)) ?? ''
}

export function suggestDescription(name: string, brand: string, aisle: string) {
  const n = name.trim() || 'blend'
  if (aisle === 'groceries')
    return `Our ${n.toLowerCase()} is dry-roasted in small batches in Kandy and ground the same week. Deep, smoky and properly hot. Use 1 tablespoon for a curry for four. Packed in a resealable kraft pouch.`
  return `${n} from ${brand || 'our shop'}. Made in small batches and checked by hand before it leaves us. Packed with care so it reaches you exactly as it left the shop.`
}

export interface QualityCheck {
  label: string
  ok: boolean
}

export function listingQuality(d: Pick<ProductDraft, 'photos' | 'name' | 'description' | 'hasSizes' | 'variants' | 'price' | 'stock'>) {
  const priced = d.hasSizes ? d.variants.length > 0 && d.variants.every((v) => (v.price ?? 0) >= 10 && v.stock !== null) : (d.price ?? 0) >= 10 && d.stock !== null
  const checks: QualityCheck[] = [
    { label: 'At least 3 photos', ok: d.photos.length >= 3 },
    { label: `Name under ${NAME_MAX} characters`, ok: d.name.trim().length >= 3 && d.name.length <= NAME_MAX },
    { label: 'Description of 100+ characters', ok: d.description.trim().length >= 100 },
    { label: 'Price and stock set', ok: priced },
    { label: '5 or more photos', ok: d.photos.length >= 5 },
  ]
  const score = Math.round((checks.filter((c) => c.ok).length / checks.length) * 100)
  return { checks, score }
}

/** Reads an image file and returns a downscaled JPEG data URL (keeps the persisted draft small). */
export function fileToPreview(file: File, max = 900): Promise<string> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file)
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height))
      const canvas = document.createElement('canvas')
      canvas.width = Math.round(img.width * scale)
      canvas.height = Math.round(img.height * scale)
      canvas.getContext('2d')?.drawImage(img, 0, 0, canvas.width, canvas.height)
      URL.revokeObjectURL(url)
      resolve(canvas.toDataURL('image/jpeg', 0.82))
    }
    img.onerror = () => {
      URL.revokeObjectURL(url)
      reject(new Error('Not an image'))
    }
    img.src = url
  })
}
