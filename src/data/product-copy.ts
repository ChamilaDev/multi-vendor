/**
 * Copy for the product page (/p/:slug). The linen shirt has its full copy from reference/Product.dc.html;
 * every other product gets generic copy built from its catalog data.
 */
import { DELIVERY, SHIRT_DETAIL, TONES, type Product, type Vendor } from './catalog'

export interface Review {
  name: string
  initials: string
  /** Avatar background (data colour). */
  tone: string
  meta: string
  stars: number
  title: string
  body: string
  photos?: string[]
  /** Mentions fit (the "Fit" review filter). */
  fit?: boolean
  helpful: number
}

export interface ProductCopy {
  title: string
  crumbs: { label: string; to?: string }[]
  sold?: number
  details: string[]
  bullets: string[]
  careTitle: string
  care: string
  questions: { q: string; a: string; when: string }[]
  reviews: Review[]
  distribution: Record<1 | 2 | 3 | 4 | 5, number>
  /** 0 (runs small) … 1 (runs big); fashion only. */
  fit?: number
  bundle: string[]
  more: string[]
}

/** Light tone behind the shirt photo for each colour (data colours). */
export const SHIRT_TONES: Record<string, string> = { Sand: '#e7dccf', Indigo: '#d4d9e8', 'Off-white': '#f1ede4', Olive: '#dfe0cb' }

export const SIZE_TABLE = {
  columns: ['Chest (cm)', 'Length (cm)', 'Sleeve (cm)'],
  rows: [
    ['S', 104, 72, 60],
    ['M', 110, 74, 61],
    ['L', 116, 76, 62],
    ['XL', 122, 78, 63],
    ['XXL', 128, 80, 64],
  ] as const,
}

export const SHIRT_COPY: ProductCopy = {
  title: 'Handloom linen shirt, relaxed fit',
  crumbs: [
    { label: 'Home', to: '/' },
    { label: 'Fashion', to: '/aisle/fashion' },
    { label: 'Men', to: '/aisle/fashion?sub=men' },
    { label: 'Shirts' },
  ],
  sold: 1940,
  details: [
    'Woven on wooden pedal looms in Galle by a team of 42 weavers, then cut and sewn in our workshop near the fort. The weave is loose and breathable, so it stays cool in the afternoon heat and softens with every wash.',
    'A relaxed fit with a straight hem, coconut-shell buttons and a single chest pocket. Wear it tucked into chinos or loose over a sarong.',
  ],
  bullets: ['100% handloom linen, 160 gsm', 'Natural dyes, low-water process', 'Model is 180 cm and wears size L'],
  careTitle: 'Materials & care',
  care: 'Hand wash or machine wash cold on a gentle cycle. Dry in the shade. Iron while slightly damp. Expect a little shrinkage (about 2%) after the first wash.',
  questions: [
    { q: 'Is the sand colour see-through?', a: 'Not on its own, but it is light. Most customers wear a vest under the white one.', when: '3 days ago' },
    { q: 'Can I get it in a custom length?', a: 'Yes, message the shop before ordering. We add Rs 500 and 2 days.', when: 'last week' },
  ],
  reviews: [
    {
      name: 'Dinesh K.',
      initials: 'DK',
      tone: '#dbe4f1',
      meta: 'Size L · Sand · 2 weeks ago',
      stars: 5,
      title: 'Cool enough for Colombo traffic',
      body: 'I wear this to the office twice a week. It breathes far better than the cotton shirts I had, and it looks better after a few washes. Sleeves are a touch long.',
      photos: ['/images/products/shirt-worn.jpg', '/images/products/shirt-weave.jpg'],
      fit: true,
      helpful: 24,
    },
    {
      name: 'Ayesha R.',
      initials: 'AR',
      tone: '#f1dcd6',
      meta: 'Size M · Indigo · gift · last month',
      stars: 5,
      title: 'Bought for my husband, now I want one',
      body: 'The indigo is deep and even. Packed in a cloth bag with a note from the weaver, which was a lovely touch. Arrived with my grocery order the same day.',
      helpful: 17,
    },
    {
      name: 'Tharaka P.',
      initials: 'TP',
      tone: '#e2efe6',
      meta: 'Size XL · Olive · last month',
      stars: 4,
      title: 'Great shirt, runs a little small',
      body: 'Order one size up if you like it loose. Exchange was easy: they collected the first one when they delivered the new size.',
      fit: true,
      helpful: 31,
    },
  ],
  distribution: SHIRT_DETAIL.reviewDistribution,
  fit: 0.58,
  bundle: SHIRT_DETAIL.bundle,
  more: ['sheets', 'dress', 'sandals', 'lamp', 'claypot'],
}

/** Star counts that add up to `reviews` and average close to `rating`. */
export function distribution(reviews: number, rating: number): Record<1 | 2 | 3 | 4 | 5, number> {
  const low = { 1: 0.012, 2: 0.02, 3: 0.05 }
  const rest = 1 - (low[1] + low[2] + low[3])
  const share5 = Math.min(1, Math.max(0, (rating - (3 * low[3] + 2 * low[2] + low[1])) / rest - 4))
  const c1 = Math.round(reviews * low[1])
  const c2 = Math.round(reviews * low[2])
  const c3 = Math.round(reviews * low[3])
  const c4 = Math.round(reviews * rest * (1 - share5))
  return { 5: reviews - c1 - c2 - c3 - c4, 4: c4, 3: c3, 2: c2, 1: c1 }
}

const FOOD_REVIEWS: Omit<Review, 'meta'>[] = [
  { name: 'Nadeesha W.', initials: 'NW', tone: TONES.fresh, stars: 5, title: 'Fresher than the supermarket', body: 'Came well packed and tasted like it was picked that morning. I have reordered three times now.', helpful: 14 },
  { name: 'Ruwan S.', initials: 'RS', tone: TONES.grocery, stars: 5, title: 'Exactly as described', body: 'Good weight, nothing broken or spilt, and it came in the same box as the rest of my order.', helpful: 9 },
  { name: 'Fathima N.', initials: 'FN', tone: TONES.beauty, stars: 4, title: 'Good, a little pricey', body: 'Quality is very good. A bit more than the market, but worth it not to carry it home in the heat.', helpful: 6 },
]

const GOODS_REVIEWS: Omit<Review, 'meta'>[] = [
  { name: 'Chathura M.', initials: 'CM', tone: TONES.tech, stars: 5, title: 'Well made and well packed', body: 'Looks better than the photos. The shop sent a short note and the box was wrapped in cloth, not plastic.', helpful: 12 },
  { name: 'Ishara D.', initials: 'ID', tone: TONES.home, stars: 5, title: 'Arrived with the rest of my order', body: 'Ordered with groceries from two other shops and it all came in one box on Friday. Very easy.', helpful: 8 },
  { name: 'Malik A.', initials: 'MA', tone: TONES.fish, stars: 4, title: 'Happy with it', body: 'Does what it says. Took a day longer than I hoped, but the seller kept me posted on WhatsApp.', helpful: 5 },
]

const AISLE_LABELS: Record<string, string> = {
  groceries: 'Groceries',
  fashion: 'Fashion',
  beauty: 'Beauty',
  'home-living': 'Home & Living',
  electronics: 'Electronics',
  'baby-kids': 'Baby & Kids',
  pets: 'Pets',
  sports: 'Sports',
}

const SUB_LABELS: Record<string, string> = {
  vegetables: 'Vegetables',
  fruit: 'Fruit',
  'rice-grains': 'Rice & grains',
  spices: 'Spices',
  'tea-coffee': 'Tea & coffee',
  'dairy-eggs': 'Dairy & eggs',
  'fish-seafood': 'Fish & seafood',
  'oils-sweeteners': 'Oils & sweeteners',
  'gift-boxes': 'Gift boxes',
}

/** Generic copy for any product without its own. */
export function genericCopy(p: Product, v: Vendor, others: { sameShop: Product[]; sameAisle: Product[]; top: Product[] }): ProductCopy {
  const food = p.aisle === 'groceries'
  const aisleLabel = AISLE_LABELS[p.aisle] ?? 'Aisle'
  const crumbs: ProductCopy['crumbs'] = [
    { label: 'Home', to: '/' },
    { label: aisleLabel, to: `/aisle/${p.aisle}` },
  ]
  if (p.sub) crumbs.push({ label: SUB_LABELS[p.sub] ?? p.sub, to: `/aisle/${p.aisle}?sub=${p.sub}` })
  crumbs.push({ label: p.name })

  const when = ['2 weeks ago', 'last month', 'last month']
  const reviews = (food ? FOOD_REVIEWS : GOODS_REVIEWS).map((r, i) => ({ ...r, meta: `${p.unit} · ${when[i]}` }))

  const pick = (list: Product[], n: number) => list.filter((x) => x.id !== p.id).slice(0, n)
  const bundle: string[] = [p.id, ...pick(others.sameShop, 2).map((x) => x.id)]
  if (bundle.length < 3) bundle.push(...pick(others.sameAisle, 3 - bundle.length).map((x) => x.id).filter((id) => !bundle.includes(id)))
  const more = [...new Set([...pick(others.sameAisle, 5), ...pick(others.top, 10)].map((x) => x.id))].slice(0, 5)

  return {
    title: p.name,
    crumbs,
    details: [
      p.fresh
        ? `${p.name} (${p.unit}) from ${v.name} in ${v.location}. Picked or landed this morning and packed to order, so it reaches you at its best.`
        : `${p.name} (${p.unit}) from ${v.name} in ${v.location}. Packed to order by the shop and checked again at our Colombo hub before it ships.`,
      p.fresh
        ? `Order by ${DELIVERY.freshCutoff} and it arrives with Pola Fresh the same evening, ${DELIVERY.freshSlot}, in a chilled bag.`
        : `It travels in the same box as the rest of your order, whichever shops you buy from.`,
    ],
    bullets: [`Sold by ${v.name}, ${v.location}`, `Unit: ${p.unit}`, p.fresh ? 'Same-day delivery in Colombo' : `Ships within ${v.shipsWithinHours} h`],
    careTitle: food ? 'Storage' : 'Care & returns',
    care: food
      ? p.fresh
        ? 'Keep chilled and use within a few days. If anything arrives bruised or warm, tell us within 24 hours for a full refund.'
        : 'Store in a cool, dry place away from sunlight. Reseal after opening. Best within 6 months.'
      : 'Wipe clean or wash as the label says. Not right? Send it back within 7 days and we collect it from your door.',
    questions: [
      { q: 'Can I pay cash on delivery?', a: 'Yes, for orders up to Rs 10,000. Card, bank transfer and Pola Pay Later work too.', when: 'last week' },
      { q: 'Does it come in one box with my other items?', a: p.fresh ? 'Fresh items come separately the same evening. Everything else arrives together.' : 'Yes. Everything is packed together at the Colombo hub.', when: '2 weeks ago' },
    ],
    reviews,
    distribution: distribution(p.reviews, p.rating),
    bundle,
    more,
  }
}
