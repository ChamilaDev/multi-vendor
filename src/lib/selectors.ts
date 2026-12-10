import { COUPONS, DELIVERY, PRODUCTS, VENDORS, type Product, type Vendor } from '@/data/catalog'

const productMap = new Map(PRODUCTS.map((p) => [p.id, p]))
const slugMap = new Map(PRODUCTS.map((p) => [p.slug, p]))
const vendorMap = new Map(VENDORS.map((v) => [v.id, v]))

export const productById = (id: string): Product | undefined => productMap.get(id)
export const productBySlug = (slug: string): Product | undefined => slugMap.get(slug)
export const vendorById = (id: string): Vendor | undefined => vendorMap.get(id)
export const productsByVendor = (vendorId: string): Product[] => PRODUCTS.filter((p) => p.vendorId === vendorId)

/** "12% off" style discount, or null when there is no old price. */
export const percentOff = (p: Pick<Product, 'price' | 'was'>) =>
  p.was && p.was > p.price ? Math.round((1 - p.price / p.was) * 100) : null

/** Minimal line shape used by the selectors (cart lines and order lines). */
export interface LineLike {
  productId: string
  qty: number
  variant?: string
  selected?: boolean
}

export interface ResolvedLine<L extends LineLike = LineLike> {
  line: L
  product: Product
  lineTotal: number
}

export interface CartGroup<L extends LineLike = LineLike> {
  vendor: Vendor
  lines: ResolvedLine<L>[]
  /** Shop sends fresh items (Pola Fresh, same evening) rather than the hub box. */
  fresh: boolean
  /** Subtotal of the selected lines in this shop. */
  subtotal: number
}

/** Lines grouped by shop, in the order shops first appear. Unknown products are dropped. */
export function cartGroups<L extends LineLike>(lines: L[]): CartGroup<L>[] {
  const groups = new Map<string, CartGroup<L>>()
  for (const line of lines) {
    const product = productById(line.productId)
    const vendor = product && vendorById(product.vendorId)
    if (!product || !vendor) continue
    let g = groups.get(vendor.id)
    if (!g) {
      g = { vendor, lines: [], fresh: false, subtotal: 0 }
      groups.set(vendor.id, g)
    }
    const lineTotal = product.price * line.qty
    g.lines.push({ line, product, lineTotal })
    if (product.fresh) g.fresh = true
    if (line.selected !== false) g.subtotal += lineTotal
  }
  return [...groups.values()]
}

export interface CartTotals {
  /** Number of selected items (sum of qty). */
  items: number
  shops: number
  subtotal: number
  /** Total savings against old prices on the selected lines. */
  savings: number
  delivery: number
  /** Rupees still needed for free delivery (0 once reached). */
  toFreeDelivery: number
  discount: number
  total: number
}

/** Totals of the selected lines: delivery Rs 350 under Rs 5,000 (free above), coupon off the subtotal. */
export function cartTotals(lines: LineLike[], coupon?: string | null): CartTotals {
  let items = 0
  let subtotal = 0
  let savings = 0
  const shops = new Set<string>()
  for (const line of lines) {
    if (line.selected === false) continue
    const p = productById(line.productId)
    if (!p) continue
    items += line.qty
    subtotal += p.price * line.qty
    if (p.was) savings += (p.was - p.price) * line.qty
    shops.add(p.vendorId)
  }
  const delivery = subtotal === 0 || subtotal >= DELIVERY.freeOver ? 0 : DELIVERY.fee
  const toFreeDelivery = Math.max(0, DELIVERY.freeOver - subtotal)
  const discount = coupon && COUPONS[coupon] ? Math.min(COUPONS[coupon].amount, subtotal) : 0
  return { items, shops: shops.size, subtotal, savings, delivery, toFreeDelivery, discount, total: subtotal + delivery - discount }
}
