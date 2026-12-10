import { PRODUCTS, SUBCATEGORIES, VENDORS, type AisleId, type Product } from '@/data/catalog'
import { GOOD_TO_KNOW } from '@/data/filters'

import { productById, vendorById } from './selectors'
import { formatRs } from './utils'

/* ── Pools ───────────────────────────────────────────────────── */

/** Products on an aisle's shelves. Fresh and Seafood are cuts of the grocery aisle. */
export function aisleProducts(id: string): Product[] {
  if (id === 'fresh') return PRODUCTS.filter((p) => p.fresh)
  if (id === 'seafood') return PRODUCTS.filter((p) => p.sub === 'fish-seafood')
  return PRODUCTS.filter((p) => p.aisle === id)
}

/** Products whose name, or whose shop's name, contains the query. Empty query = everything. */
export function searchProducts(q: string): Product[] {
  const needle = q.trim().toLowerCase()
  if (!needle) return PRODUCTS
  return PRODUCTS.filter((p) => p.name.toLowerCase().includes(needle) || vendorById(p.vendorId)?.name.toLowerCase().includes(needle))
}

export const searchShops = (q: string) => {
  const needle = q.trim().toLowerCase()
  return needle ? VENDORS.filter((v) => v.name.toLowerCase().includes(needle)) : []
}

/* ── Sub-categories ──────────────────────────────────────────── */

/** Mega-menu links use the label as a slug; map those onto catalog sub ids. */
const SUB_ALIASES: Record<string, string> = {
  'spices-and-curry-powders': 'spices',
  'rice-and-grains': 'rice-grains',
  'tea-and-coffee': 'tea-coffee',
  'oils-and-ghee': 'oils-sweeteners',
  fruits: 'fruit',
  'eggs-and-dairy': 'dairy-eggs',
  'fish-and-seafood': 'fish-seafood',
}

export const normaliseSub = (sub: string | null) => (sub ? (SUB_ALIASES[sub] ?? sub) : null)

/** Sub-category chips for a pool: the grocery subs that have products in it. */
export function subsFor(pool: Product[]) {
  const present = new Set(pool.map((p) => p.sub).filter(Boolean))
  return (SUBCATEGORIES.groceries ?? []).filter((s) => present.has(s.id))
}

/* ── Filters in the URL ──────────────────────────────────────── */

export type SortKey = 'pop' | 'low' | 'high' | 'rating'
export const SORTS: { value: SortKey; label: string }[] = [
  { value: 'pop', label: 'Most popular' },
  { value: 'low', label: 'Price, low to high' },
  { value: 'high', label: 'Price, high to low' },
  { value: 'rating', label: 'Best rated' },
]

export interface Filters {
  sub: string | null
  /** Aisle facet (search page). */
  aisle: AisleId | null
  max: number | null
  shops: string[]
  sameDay: boolean
  sale: boolean
  cod: boolean
  rating: number
  tags: string[]
  sort: SortKey
  view: 'grid' | 'list'
}

const list = (v: string | null) => (v ? v.split(',').filter(Boolean) : [])

export function readFilters(params: URLSearchParams): Filters {
  const max = Number(params.get('max'))
  const rating = Number(params.get('rating'))
  const sort = params.get('sort') as SortKey | null
  return {
    sub: normaliseSub(params.get('sub')),
    aisle: (params.get('aisle') as AisleId | null) || null,
    max: Number.isFinite(max) && max > 0 ? max : null,
    shops: list(params.get('shop')),
    sameDay: params.get('sameday') === '1',
    sale: params.get('sale') === '1',
    cod: params.get('cod') === '1',
    rating: rating === 4 || rating === 4.5 ? rating : 0,
    tags: list(params.get('tags')),
    sort: sort && SORTS.some((s) => s.value === sort) ? sort : 'pop',
    view: params.get('view') === 'list' ? 'list' : 'grid',
  }
}

/** Patch for the URL: undefined/null/''/false/[] removes the key. Keeps q and anything else. */
export type FilterPatch = Partial<Record<'sub' | 'aisle' | 'max' | 'shop' | 'sameday' | 'sale' | 'cod' | 'rating' | 'tags' | 'sort' | 'view', string | number | boolean | string[] | null>>

export function applyPatch(params: URLSearchParams, patch: FilterPatch) {
  const next = new URLSearchParams(params)
  for (const [k, v] of Object.entries(patch)) {
    const value = Array.isArray(v) ? v.join(',') : v === true ? '1' : v
    if (value === null || value === undefined || value === false || value === '' || value === 0) next.delete(k)
    else next.set(k, String(value))
  }
  return next
}

/** Cash on delivery is offered up to this order value. */
export const COD_LIMIT = 10000

/** Everything except the sub/aisle facet (those pick the pool shown by the chips). */
export function applyFilters(pool: Product[], f: Filters): Product[] {
  let out = pool.filter(
    (p) =>
      (!f.sub || p.sub === f.sub) &&
      (!f.aisle || p.aisle === f.aisle) &&
      (f.max === null || p.price <= f.max) &&
      (f.shops.length === 0 || f.shops.includes(p.vendorId)) &&
      (!f.sameDay || p.fresh) &&
      (!f.sale || (p.was !== undefined && p.was > p.price)) &&
      (!f.cod || p.price <= COD_LIMIT) &&
      p.rating >= f.rating &&
      f.tags.every((t) => GOOD_TO_KNOW.find((g) => g.id === t)?.ids.includes(p.id)),
  )
  if (f.sort === 'low') out = [...out].sort((a, b) => a.price - b.price)
  else if (f.sort === 'high') out = [...out].sort((a, b) => b.price - a.price)
  else if (f.sort === 'rating') out = [...out].sort((a, b) => b.rating - a.rating || b.reviews - a.reviews)
  else out = [...out].sort((a, b) => b.reviews - a.reviews)
  return out
}

/** Price slider bounds for a pool: cheapest item rounded down to dearest rounded up, in steps. */
export function priceRange(pool: Product[]) {
  const prices = pool.map((p) => p.price)
  const top = Math.max(0, ...prices)
  const step = top > 20000 ? 1000 : top > 5000 ? 500 : 100
  const min = prices.length ? Math.floor(Math.min(...prices) / step) * step : 0
  return { min, max: Math.max(min + step, Math.ceil(top / step) * step), step }
}

/** 14 histogram bars of product counts across the price range. */
export function priceHistogram(pool: Product[], range: { min: number; max: number }, bins = 14) {
  const width = (range.max - range.min) / bins
  const counts = Array.from({ length: bins }, () => 0)
  for (const p of pool) counts[Math.min(bins - 1, Math.floor((p.price - range.min) / width))]++
  const top = Math.max(1, ...counts)
  return counts.map((n, i) => ({ from: range.min + i * width, n, h: n / top }))
}

export interface ActiveChip {
  key: string
  label: string
  patch: FilterPatch
}

/** One removable chip per active filter (sub/aisle facets are shown by their own chips row). */
export function activeChips(f: Filters, opts: { includeSub?: boolean } = {}): ActiveChip[] {
  const chips: ActiveChip[] = []
  if (opts.includeSub && f.sub) {
    const s = SUBCATEGORIES.groceries?.find((x) => x.id === f.sub)
    if (s) chips.push({ key: 'sub', label: s.name, patch: { sub: null } })
  }
  for (const id of f.shops) {
    const v = vendorById(id)
    if (v) chips.push({ key: `shop-${id}`, label: v.name, patch: { shop: f.shops.filter((x) => x !== id) } })
  }
  if (f.max !== null) chips.push({ key: 'max', label: `Under ${formatRs(f.max)}`, patch: { max: null } })
  if (f.sameDay) chips.push({ key: 'sameday', label: 'Same day', patch: { sameday: null } })
  if (f.sale) chips.push({ key: 'sale', label: 'On sale', patch: { sale: null } })
  if (f.cod) chips.push({ key: 'cod', label: 'Cash on delivery', patch: { cod: null } })
  if (f.rating) chips.push({ key: 'rating', label: `${f.rating}+ stars`, patch: { rating: null } })
  for (const t of f.tags) {
    const g = GOOD_TO_KNOW.find((x) => x.id === t)
    if (g) chips.push({ key: `tag-${t}`, label: g.label, patch: { tags: f.tags.filter((x) => x !== t) } })
  }
  return chips
}

/** Reset every filter (keeps q, sort and view). */
export const CLEAR_ALL: FilterPatch = { sub: null, max: null, shop: null, sameday: null, sale: null, cod: null, rating: null, tags: null }

/** Products that exist (guards ids in data files). */
export const existing = (ids: string[]) => ids.map(productById).filter((p): p is Product => p !== undefined)
