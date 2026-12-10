import { SELLER } from '@/data/catalog'
import { productById } from '@/lib/selectors'

/** Seller centre demo data for Kandy Spice Co. Totals are worked out from catalog prices. */

export interface ShipOrder {
  id: string
  time: string
  customer: string
  lines: { productId: string; qty: number }[]
  total: number
}

const order = (id: string, time: string, customer: string, lines: [string, number][]): ShipOrder => {
  const ls = lines.map(([productId, qty]) => ({ productId, qty }))
  return { id, time, customer, lines: ls, total: ls.reduce((n, l) => n + (productById(l.productId)?.price ?? 0) * l.qty, 0) }
}

/** The 12 orders waiting for today's pickup (SELLER.toShip). #41873 is the shopper's demo order. */
export const ORDERS_TO_SHIP: ShipOrder[] = [
  order('#41873', '11:42 am', 'Ruwani F., Colombo 05', [['curry', 2], ['cinnamon', 1]]),
  order('#41866', '11:20 am', 'Kamal P., Dehiwala', [['giftbox', 1]]),
  order('#41851', '10:58 am', 'Ishan W., Kurunegala', [['chilli', 3]]),
  order('#41840', '10:31 am', 'Nadeesha S., Maharagama', [['pepper', 1], ['cardamom', 1]]),
  order('#41822', '9:47 am', 'Fathima R., Kandy', [['masala', 2], ['turmeric', 1]]),
  order('#41815', '9:30 am', 'Dilan J., Negombo', [['curry', 1]]),
  order('#41809', '9:12 am', 'Anjali M., Nugegoda', [['spicetea', 2], ['cloves', 1]]),
  order('#41797', '8:54 am', 'Ravi K., Matara', [['cinnamon', 2]]),
  order('#41788', '8:31 am', 'Shanika D., Galle', [['giftbox', 1], ['turmeric', 1]]),
  order('#41776', '8:05 am', 'Mohamed A., Wattala', [['chilli', 1], ['curry', 1]]),
  order('#41761', '7:48 am', 'Priya N., Jaffna', [['cardamom', 2]]),
  order('#41750', '7:20 am', 'Tharindu L., Kadawatha', [['pepper', 1], ['masala', 1], ['cloves', 1]]),
]

export type Range = 'today' | 'week' | 'month'

export interface Kpi {
  label: string
  value: string
  delta: string
  tone: 'up' | 'down' | 'muted'
}

const weekSales = SELLER.week.reduce((n, d) => n + d.revenue, 0)
const weekOrders = SELLER.week.reduce((n, d) => n + d.orders, 0)
/** Today is Thursday in the demo week. */
const today = SELLER.week[3]

const rs = (n: number) => 'Rs ' + n.toLocaleString('en-US')

export const KPIS: Record<Range, Kpi[]> = {
  today: [
    { label: 'Sales', value: rs(today.revenue), delta: '+8% on last Thursday', tone: 'up' },
    { label: 'Orders', value: String(today.orders), delta: '+3 on last Thursday', tone: 'up' },
    { label: 'Visitors who bought', value: '5.1%', delta: '+0.2 pts', tone: 'up' },
    { label: 'Shop rating', value: '4.9', delta: '12,400 reviews', tone: 'muted' },
  ],
  week: [
    { label: 'Sales', value: rs(weekSales), delta: '+12% on last week', tone: 'up' },
    { label: 'Orders', value: String(weekOrders), delta: '+18 on last week', tone: 'up' },
    { label: 'Visitors who bought', value: '4.8%', delta: '−0.3 pts', tone: 'down' },
    { label: 'Shop rating', value: '4.9', delta: '12,400 reviews', tone: 'muted' },
  ],
  month: [
    { label: 'Sales', value: rs(692400), delta: '1–10 Dec · +9% on November', tone: 'up' },
    { label: 'Orders', value: '304', delta: '+21 on November', tone: 'up' },
    { label: 'Visitors who bought', value: '4.7%', delta: '−0.1 pts', tone: 'down' },
    { label: 'Shop rating', value: '4.9', delta: '12,400 reviews', tone: 'muted' },
  ],
}

/** Low-stock rows (SELLER.lowStock) matched to catalog products for photos, with the default restock amounts. */
export const LOW_STOCK = SELLER.lowStock.map((l, i) => ({
  ...l,
  productId: ['cardamom', 'giftbox', 'cloves', 'pepper'][i],
  restock: [24, 12, 20, 24][i],
}))

export interface ReviewToAnswer {
  id: string
  name: string
  stars: number
  body: string
  product: string
  suggested: string
}

export const REVIEWS_TO_ANSWER: ReviewToAnswer[] = [
  {
    id: 'r-ishan',
    name: 'Ishan, Kurunegala',
    stars: 4,
    body: 'Chilli powder is properly hot. Took two days to arrive.',
    product: 'Chilli powder, extra hot',
    suggested: 'Thank you, Ishan. We’re adding a Kurunegala pickup to make it faster.',
  },
  {
    id: 'r-shanika',
    name: 'Shanika, Galle',
    stars: 5,
    body: 'The gift box was perfect for my in-laws.',
    product: 'Spice gift box, 6 jars',
    suggested: 'So glad they liked it, Shanika. Thank you for choosing us.',
  },
  {
    id: 'r-dilan',
    name: 'Dilan, Negombo',
    stars: 4,
    body: 'Lovely curry powder. Would buy a 500 g pack if you made one.',
    product: 'Roasted curry powder',
    suggested: 'Thank you, Dilan. A 500 g pack is coming next month.',
  },
]

/* ── Add product ─────────────────────────────────────────────── */

export const PRODUCT_AISLES = [
  { id: 'groceries', name: 'Groceries', categories: ['Spices & curry powders', 'Whole spices', 'Tea & coffee', 'Gift boxes'] },
  { id: 'fresh', name: 'Fresh', categories: ['Vegetables', 'Fruit', 'Herbs'] },
  { id: 'home-living', name: 'Home & Living', categories: ['Kitchen & dining', 'Storage'] },
] as const

export const FEE_RATE = SELLER.payout.feeRate
export const MAX_PHOTOS = 6
export const NAME_MAX = 80
