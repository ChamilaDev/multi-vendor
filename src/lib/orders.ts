import { DELIVERY, DEMO_ORDER, SHOPPER, type Vendor } from '@/data/catalog'
import { cartGroups, productById, type CartGroup } from '@/lib/selectors'
import type { Order, OrderLine, PayMethod } from '@/store/orders'

export const PAY_LABEL: Record<PayMethod, string> = {
  card: 'Paid by card',
  cod: 'Cash on delivery',
  later: 'Pola Pay Later',
  bank: 'Bank transfer',
}

export const EXPRESS_DAY = 'Tomorrow by 6 pm'

export const addressById = (id: string) => SHOPPER.addresses.find((a) => a.id === id) ?? SHOPPER.addresses[0]

const NUMBERS = ['No', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten']
export const numberWord = (n: number) => NUMBERS[n] ?? String(n)
export const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/** Fresh lines (one same-evening delivery) and the rest (one box from the hub), each grouped by shop. */
export function splitShipments(lines: OrderLine[]) {
  const fresh = lines.filter((l) => productById(l.productId)?.fresh)
  const box = lines.filter((l) => !productById(l.productId)?.fresh)
  return { fresh, box, freshGroups: cartGroups(fresh), boxGroups: cartGroups(box) }
}

export function orderMeta(o: Order) {
  const items = o.lines.reduce((n, l) => n + l.qty, 0)
  const shops = new Set(o.lines.map((l) => productById(l.productId)?.vendorId).filter(Boolean)).size
  return { items, shops, label: `${plural(items, 'item')} · ${plural(shops, 'shop')}` }
}

/* ── Dates ───────────────────────────────────────────────────── */

// Day-first dates as in en-LK ("Fri, 11 Dec"); en-GB gives the same order in every browser.

const sameDay = (a: Date, b: Date) => a.toDateString() === b.toDateString()

/** "Today" or "2 Dec". */
export function shortDate(iso: string) {
  const d = new Date(iso)
  return sameDay(d, new Date()) ? 'Today' : d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/** "today 11:42 am" or "Tue, 2 Dec, 9:15 am". */
export function placedLabel(iso: string) {
  const d = new Date(iso)
  const time = d.toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
  return sameDay(d, new Date()) ? `today ${time}` : `${d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, ${time}`
}

/* ── Tracking ────────────────────────────────────────────────── */

export interface Leg {
  vendor: Vendor
  status: string
  progress: number
  detail: string
  done: boolean
}

/** Per-shop legs of the box. The demo order uses DEMO_ORDER's legs; a new order starts with every shop packing. */
export function boxLegs(o: Order, groups: CartGroup[]): Leg[] {
  return groups.map((g) => {
    const demo = o.stage === 'out' ? DEMO_ORDER.boxShipment.legs.find((l) => l.vendorId === g.vendor.id) : undefined
    if (demo) return { vendor: g.vendor, status: demo.status, progress: demo.progress, detail: demo.detail, done: demo.progress >= 100 }
    if (o.stage === 'delivered') return { vendor: g.vendor, status: 'Delivered', progress: 100, detail: `${g.vendor.location} · in your box`, done: true }
    return { vendor: g.vendor, status: 'Packing now', progress: 15, detail: `${g.vendor.location} · pickup by 6 pm`, done: false }
  })
}

export function boxDay(o: Order) {
  return o.boxSpeed === 'express' ? EXPRESS_DAY : DELIVERY.boxDay
}

export interface Step {
  title: string
  detail: string
  state: 'done' | 'current' | 'next'
}

/** Pola Fresh steps: placed → packed cold → out for delivery → delivered. */
export function freshSteps(o: Order, shop?: Vendor): Step[] {
  const placed = new Date(o.placedAt).toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
  const name = shop?.name ?? 'the shop'
  const rider = DEMO_ORDER.freshShipment.rider
  if (o.stage === 'out')
    return [
      { title: 'Order placed', detail: placed, state: 'done' },
      { title: `Packed cold at ${name}`, detail: '3:05 pm', state: 'done' },
      { title: 'Out for delivery', detail: `5:24 pm · with ${rider}`, state: 'current' },
      { title: 'Delivered', detail: 'Around 6:10 pm', state: 'next' },
    ]
  if (o.stage === 'delivered')
    return [
      { title: 'Order placed', detail: placed, state: 'done' },
      { title: `Packed cold at ${name}`, detail: 'Same afternoon', state: 'done' },
      { title: 'Out for delivery', detail: 'Same evening', state: 'done' },
      { title: 'Delivered', detail: 'Handed over at the door', state: 'done' },
    ]
  return [
    { title: 'Order placed', detail: placed, state: 'done' },
    { title: `Packing at ${name}`, detail: `Packed cold before ${DELIVERY.freshCutoff}`, state: 'current' },
    { title: 'Out for delivery', detail: 'A rider is assigned at 5 pm', state: 'next' },
    { title: 'Delivered', detail: o.freshSlot ?? `Tonight ${DELIVERY.freshSlot}`, state: 'next' },
  ]
}
