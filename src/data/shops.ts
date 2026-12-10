import { AISLES, PRODUCTS, SUBCATEGORIES, TONES, type Product, type Vendor } from '@/data/catalog'

/** Shop page copy. Kandy Spice Co. has the full reference content; other shops get one built from their data. */

export interface ShopCoupon {
  /** Stored in the wishlist store when collected. */
  id: string
  big: string
  small: string
  title: string
  condition: string
}

export interface ShopStory {
  kicker: string
  title: string
  body: string
  figures: { value: string; label: string }[]
  image?: string
  imageAlt?: string
}

export interface ShopQuote {
  body: string
  by: string
  stars: number
}

export interface ShopContent {
  cover?: { image: string; alt: string }
  /** Shown in the rating line; falls back to the sum of product reviews. */
  reviews: number
  onTime?: number
  coupons: ShopCoupon[]
  story?: ShopStory
  collections: { id: string; label: string; ids: string[] }[]
  quotes: ShopQuote[]
  policies: { shipping: string; returns: string; payment: string }
}

const PAYMENT = 'Card, bank transfer, cash on delivery, Pay Later.'

const SPICE: ShopContent = {
  cover: { image: '/images/scenes/spice-mill-banner.jpg', alt: 'Open sacks of whole and ground spices at a market stall' },
  reviews: 12400,
  onTime: 98,
  coupons: [
    { id: 'spice-300', big: 'Rs 300', small: 'off', title: 'Shop coupon', condition: 'On orders over Rs 3,000' },
    { id: 'spice-2for1', big: '2 for 1', small: 'curry blends', title: 'Weekend offer', condition: 'Mix any two blends · ends Sunday' },
    { id: 'spice-freeship', big: 'Free', small: 'delivery', title: 'Free delivery', condition: 'From this shop over Rs 2,500' },
  ],
  story: {
    kicker: 'From the mill',
    title: 'We still roast curry powder the way Seelawathie did in 1987.',
    body: 'Coriander, cumin and fennel come in from farms around Matale every Monday. We dry-roast each spice on its own, cool it on mats and grind it on Wednesday. It reaches your kitchen within ten days of roasting.',
    figures: [
      { value: '3rd', label: 'generation' },
      { value: '10 days', label: 'roast to door' },
      { value: '14', label: 'farms we buy from' },
    ],
    image: '/images/scenes/spice-roasting.jpg',
    imageAlt: 'Whole spices dry-roasting in an iron pan',
  },
  collections: [
    { id: 'curry', label: 'Curry powders', ids: ['curry', 'chilli', 'masala', 'turmeric'] },
    { id: 'whole', label: 'Whole spices', ids: ['cinnamon', 'pepper', 'cardamom', 'cloves'] },
    { id: 'tea', label: 'Tea blends', ids: ['spicetea'] },
    { id: 'gift', label: 'Gift boxes', ids: ['giftbox'] },
  ],
  quotes: [
    { body: 'The roasted curry powder smells like my grandmother’s kitchen. I order it every month now.', by: 'Nadeesha, Maharagama', stars: 5 },
    { body: 'Sent the gift box to my sister in Melbourne via a friend. Beautifully packed, every jar sealed.', by: 'Kamal, Dehiwala', stars: 5 },
    { body: 'Chilli powder is properly hot. Pepper is the best I have bought online. Delivery took two days.', by: 'Ishan, Kurunegala', stars: 5 },
  ],
  policies: {
    shipping: 'Dispatched from Kandy within 24 h. 1–3 days island-wide.',
    returns: 'Unopened items within 7 days. Damaged jars replaced free.',
    payment: PAYMENT,
  },
}

/** Scene photos that suit a shop's cover or story when it has no content of its own. */
const SCENES: Record<string, { image: string; alt: string }> = {
  loom: { image: '/images/scenes/weaver-loom.jpg', alt: 'Hands weaving cotton on a wooden handloom' },
  batik: { image: '/images/scenes/fashion-handloom.jpg', alt: 'Folded handloom fabrics in warm colours' },
  lotus: { image: '/images/scenes/beauty-ayurveda.jpg', alt: 'Herbs, oils and soaps laid out on a table' },
  herbal: { image: '/images/scenes/beauty-ayurveda.jpg', alt: 'Herbs, oils and soaps laid out on a table' },
  clay: { image: '/images/scenes/home-clay-cane.jpg', alt: 'Clay pots and cane baskets in a sunny room' },
  weave: { image: '/images/scenes/home-clay-cane.jpg', alt: 'Clay pots and cane baskets in a sunny room' },
  gampaha: { image: '/images/scenes/fresh-farmer.jpg', alt: 'A farmer holding a crate of fresh vegetables' },
}

const GENERIC_QUOTES = {
  food: [
    { body: 'Came well packed and tasted like it was picked that morning. I have reordered three times now.', by: 'Nadeesha, Maharagama', stars: 5 },
    { body: 'Good weight, nothing broken or spilt, and it came in the same box as the rest of my order.', by: 'Ruwan, Nugegoda', stars: 5 },
    { body: 'A bit more than the market, but worth it not to carry it home in the heat.', by: 'Fathima, Wattala', stars: 4 },
  ],
  goods: [
    { body: 'Looks better than the photos. The box was wrapped in cloth, not plastic.', by: 'Chathura, Kandy', stars: 5 },
    { body: 'Ordered with groceries from two other shops and it all came in one box on Friday.', by: 'Ishara, Colombo 06', stars: 5 },
    { body: 'Took a day longer than I hoped, but the seller kept me posted on WhatsApp.', by: 'Malik, Galle', stars: 4 },
  ],
}

const FOOD_AISLES = new Set(['groceries', 'fresh', 'seafood'])
const subName = (id: string) => SUBCATEGORIES.groceries?.find((s) => s.id === id)?.name
const aisleName = (id: string) => AISLES.find((a) => a.id === id)?.name ?? id

/** Collections from the products' sub-category (groceries) or aisle. Only worth chips when there are two or more. */
function collectionsFor(products: Product[]) {
  const groups = new Map<string, { id: string; label: string; ids: string[] }>()
  for (const p of products) {
    const key = p.sub ?? p.aisle
    const label = (p.sub && subName(p.sub)) || aisleName(p.aisle)
    const g = groups.get(key) ?? { id: key, label, ids: [] }
    g.ids.push(p.id)
    groups.set(key, g)
  }
  return groups.size > 1 ? [...groups.values()] : []
}

function genericContent(v: Vendor): ShopContent {
  const products = PRODUCTS.filter((p) => p.vendorId === v.id)
  const food = products.some((p) => FOOD_AISLES.has(p.aisle))
  const scene = SCENES[v.id]
  const days = Math.max(1, Math.round(v.shipsWithinHours / 24))
  const fresh = products.some((p) => p.fresh)
  return {
    cover: scene,
    reviews: products.reduce((n, p) => n + p.reviews, 0),
    coupons: [
      { id: `${v.id}-200`, big: 'Rs 200', small: 'off', title: 'Shop coupon', condition: 'On orders over Rs 2,000' },
      { id: `${v.id}-freeship`, big: 'Free', small: 'delivery', title: 'Free delivery', condition: 'From this shop over Rs 2,500' },
    ],
    story: v.story
      ? {
          kicker: `From ${v.location}`,
          title: v.story,
          body: `Every order is packed by hand in ${v.location} and travels to our Colombo hub, where it joins the rest of your box.`,
          figures: [
            { value: v.rating.toFixed(1), label: 'average rating' },
            { value: v.sales.toLocaleString('en-US'), label: 'orders packed' },
            { value: `${v.shipsWithinHours} h`, label: 'to dispatch' },
          ],
          image: scene?.image ?? products[0]?.image,
          imageAlt: scene?.alt ?? products[0]?.imageAlt,
        }
      : undefined,
    collections: collectionsFor(products),
    quotes: GENERIC_QUOTES[food ? 'food' : 'goods'],
    policies: {
      shipping: fresh
        ? `Fresh orders before 2 pm arrive the same evening in Colombo. Everything else dispatched from ${v.location} within ${v.shipsWithinHours} h.`
        : `Dispatched from ${v.location} within ${v.shipsWithinHours} h. ${days + 1}–${days + 3} days island-wide.`,
      returns: food ? 'Anything that arrives damaged or not fresh is replaced free.' : 'Unused items in their packaging within 7 days.',
      payment: PAYMENT,
    },
  }
}

export function shopContent(v: Vendor): ShopContent {
  return v.id === 'spice' ? SPICE : genericContent(v)
}

/** Tone behind a shop's cover collage. */
export const COVER_TONE = TONES.grocery
