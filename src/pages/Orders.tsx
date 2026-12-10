import { Bike, CreditCard, FileText, Gift, LifeBuoy, MapPin, Package, PackageCheck } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { BoxTracker, OrderItems } from '@/components/orders/BoxTracker'
import { FreshTracker } from '@/components/orders/FreshTracker'
import { ProductImage } from '@/components/shop/ProductImage'
import { Button, buttonVariants } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { ease, rise } from '@/lib/motion'
import { addressById, orderMeta, PAY_LABEL, placedLabel, plural, shortDate, splitShipments } from '@/lib/orders'
import { productById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useOrders, type Order } from '@/store/orders'

type List = 'active' | 'past' | 'returns'

const inList = (o: Order, l: List) => (l === 'returns' ? o.status === 'return' || o.returns.length > 0 : o.status === l)

function statusTag(o: Order) {
  if (o.status === 'return') return { label: 'Returned', cls: 'bg-amber-soft text-amber' }
  if (o.stage === 'delivered') return { label: 'Delivered', cls: 'bg-sunken text-ink-2' }
  if (o.stage === 'out') return { label: 'On the way', cls: 'bg-green-soft text-green' }
  return { label: 'Packing', cls: 'bg-amber-soft text-amber' }
}

function OrderCard({ order: o, selected, onPick }: { order: Order; selected: boolean; onPick: () => void }) {
  const tag = statusTag(o)
  const meta = orderMeta(o)
  return (
    <button
      type="button"
      onClick={onPick}
      aria-pressed={selected}
      className={cn(
        'flex w-full cursor-pointer flex-col gap-2 rounded-[14px] border-[1.5px] bg-surface p-3.5 text-left transition-colors duration-200',
        selected ? 'border-ink' : 'border-line hover:border-line-2',
      )}
    >
      <span className="flex w-full items-center justify-between gap-2">
        <b className="text-sm">{o.number}</b>
        <span className={cn('inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold', tag.cls)}>{tag.label}</span>
      </span>
      <span className="flex items-center gap-1">
        {o.lines.slice(0, 3).map((l) => {
          const p = productById(l.productId)
          return p ? <ProductImage key={l.productId + (l.variant ?? '')} src={p.image} alt="" tone={p.tone} sizes="34px" zoom={false} className="size-[34px] rounded-lg" /> : null
        })}
        <span className="ml-1.5 text-xs text-ink-3">{meta.label}</span>
      </span>
      <span className="flex w-full justify-between text-xs text-ink-3">
        <span>{shortDate(o.placedAt)}</span>
        <b className="text-ink tabular-nums">{formatRs(o.total)}</b>
      </span>
    </button>
  )
}

function headline(o: Order, hasFresh: boolean, hasBox: boolean) {
  if (o.status === 'return') return 'Returned and refunded'
  if (o.stage === 'delivered') return `Delivered ${shortDate(o.placedAt) === 'Today' ? 'today' : `on ${shortDate(o.placedAt)}`}`
  if (hasFresh && hasBox) return 'Arriving in two parts'
  if (hasFresh) return 'Arriving tonight'
  return 'Arriving in one box'
}

function OrderDetail({ order: o }: { order: Order }) {
  const { fresh, freshGroups, boxGroups } = useMemo(() => splitShipments(o.lines), [o.lines])
  const allGroups = useMemo(() => [...freshGroups, ...boxGroups], [freshGroups, boxGroups])
  const hasFresh = freshGroups.length > 0
  const hasBox = boxGroups.length > 0
  const [ship, setShip] = useState<'fresh' | 'box'>(hasFresh ? 'fresh' : 'box')
  const freshItems = fresh.reduce((n, l) => n + l.qty, 0)
  const boxItems = o.lines.reduce((n, l) => n + l.qty, 0) - freshItems
  const live = o.stage !== 'delivered'
  const address = addressById(o.addressId)

  const tabs = [
    hasFresh && {
      id: 'fresh' as const,
      n: 1,
      icon: Bike,
      title: 'Pola Fresh',
      sub: `${freshGroups.map((g) => g.vendor.name).join(', ')} · ${plural(freshItems, 'item')}`,
      status: o.stage === 'out' ? 'Out for delivery' : 'Packing',
      fresh: true,
    },
    hasBox && {
      id: 'box' as const,
      n: hasFresh ? 2 : 1,
      icon: Package,
      title: 'One box',
      sub: `${plural(boxGroups.length, 'shop')} · ${plural(boxItems, 'item')}`,
      status: o.boxSpeed === 'express' ? 'Tomorrow' : 'Friday',
      fresh: false,
    },
  ].filter(Boolean) as { id: 'fresh' | 'box'; n: number; icon: typeof Bike; title: string; sub: string; status: string; fresh: boolean }[]

  return (
    <motion.div key={o.number} variants={rise} initial="hidden" animate="show" className="flex min-w-0 flex-col gap-[18px]">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1">
          <span className="font-mono text-sm text-ink-3">
            Order {o.number} · placed {placedLabel(o.placedAt)}
          </span>
          <h2 className="font-display text-[30px] leading-[1.05] font-bold tracking-[-.03em] sm:text-[38px]">{headline(o, hasFresh, hasBox)}</h2>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={() => toast.success(`Invoice for ${o.number} downloaded`, { description: 'A PDF with one section per shop.' })}>
            <FileText aria-hidden="true" />
            Invoice
          </Button>
          <Button variant="outline" size="sm" onClick={() => toast('Pola help', { description: 'Chat opens with accounts. Call 011 750 0000, 8 am to 10 pm.' })}>
            <LifeBuoy aria-hidden="true" />
            Get help
          </Button>
        </div>
      </div>

      {live ? (
        <>
          {tabs.length > 1 && (
            <div role="group" aria-label="Shipments" className="flex flex-col gap-2.5 sm:flex-row">
              {tabs.map((t) => {
                const on = ship === t.id
                return (
                  <button
                    key={t.id}
                    type="button"
                    aria-pressed={on}
                    onClick={() => setShip(t.id)}
                    className={cn(
                      'flex flex-1 cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] px-4 py-3.5 text-left transition-colors duration-200',
                      on ? 'border-ink bg-ink text-white' : 'border-line bg-surface text-ink hover:border-line-2',
                    )}
                  >
                    <span className={cn('grid size-10 shrink-0 place-items-center rounded-[10px]', on ? 'bg-white/14' : 'bg-sunken')}>
                      <t.icon aria-hidden="true" className="size-5" />
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b>{t.title}</b>
                      <span className="truncate text-xs opacity-80">{t.sub}</span>
                    </span>
                    <span className={cn('inline-flex h-6 shrink-0 items-center rounded-md px-2 text-xs font-semibold', t.fresh ? 'bg-green text-white' : 'bg-amber-soft text-amber')}>{t.status}</span>
                  </button>
                )
              })}
            </div>
          )}

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={ship} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.25, ease }}>
              {ship === 'fresh' && hasFresh ? (
                <div className="flex flex-col gap-[18px]">
                  <FreshTracker order={o} shop={freshGroups[0]?.vendor} items={freshItems} />
                  <div className="rounded-2xl border border-line bg-surface px-5 py-4 sm:px-6">
                    <OrderItems order={o} groups={freshGroups} />
                  </div>
                </div>
              ) : (
                <BoxTracker order={o} groups={boxGroups} />
              )}
            </motion.div>
          </AnimatePresence>
        </>
      ) : (
        <div className="rounded-2xl border border-line bg-surface px-5 py-[22px] sm:px-6">
          <p className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-green">
            <PackageCheck aria-hidden="true" className="size-[18px]" />
            {o.status === 'return' ? `Refund of ${formatRs(o.total)} sent to ${PAY_LABEL[o.paidBy]}` : `All ${plural(o.lines.reduce((n, l) => n + l.qty, 0), 'item')} delivered to ${address.label}`}
          </p>
          <OrderItems order={o} groups={allGroups} />
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-5 gap-y-2.5 rounded-2xl border border-line bg-surface px-5 py-4 text-sm">
        <span className="flex min-w-[min(260px,100%)] flex-1 items-start gap-2.5">
          <MapPin aria-hidden="true" className="mt-0.5 size-[18px] shrink-0" />
          <span>
            <b>{live ? 'Delivering to' : 'Delivered to'} {address.label}</b> · {address.line}
          </span>
        </span>
        {o.giftNote && (
          <span className="inline-flex items-center gap-2 text-ink-2">
            <Gift aria-hidden="true" className="size-[18px]" />
            Packed as a gift
          </span>
        )}
        <span className="inline-flex items-center gap-2.5">
          <CreditCard aria-hidden="true" className="size-[18px]" />
          {PAY_LABEL[o.paidBy]} · <b className="tabular-nums">{formatRs(o.total)}</b>
        </span>
      </div>
    </motion.div>
  )
}

export default function Orders() {
  const orders = useOrders((s) => s.orders)
  const [params, setParams] = useSearchParams()
  const wanted = orders.find((o) => o.number === params.get('order'))
  const [list, setList] = useState<List>(() => (wanted ? (wanted.status === 'return' ? 'returns' : wanted.status) : 'active'))

  const shown = orders.filter((o) => inList(o, list))
  const selected = (wanted && inList(wanted, list) ? wanted : shown[0]) ?? null
  const pick = (o: Order) => setParams({ order: o.number }, { replace: true, preventScrollReset: true })

  const counts = {
    active: orders.filter((o) => inList(o, 'active')).length,
    past: orders.filter((o) => inList(o, 'past')).length,
    returns: orders.filter((o) => inList(o, 'returns')).length,
  }

  return (
    <div className="wrap grid grid-cols-1 items-start gap-7 pt-7 pb-20 lg:grid-cols-[300px_minmax(0,1fr)]">
      <motion.aside variants={rise} initial="hidden" animate="show" aria-label="My orders" className="flex flex-col gap-3">
        <h1 className="text-h1">My orders</h1>
        <Segmented
          aria-label="Order list"
          value={list}
          onValueChange={(v) => {
            setList(v)
            const first = orders.find((o) => inList(o, v))
            if (first) pick(first)
          }}
          options={[
            { value: 'active', label: `Active (${counts.active})` },
            { value: 'past', label: `Past (${counts.past})` },
            { value: 'returns', label: counts.returns ? `Returns (${counts.returns})` : 'Returns' },
          ]}
        />
        <motion.ul layout className="flex flex-col gap-3 max-lg:grid max-lg:grid-cols-[repeat(auto-fill,minmax(260px,1fr))]">
          <AnimatePresence initial={false} mode="popLayout">
            {shown.map((o) => (
              <motion.li key={o.number} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25, ease }}>
                <OrderCard order={o} selected={selected?.number === o.number} onPick={() => pick(o)} />
              </motion.li>
            ))}
          </AnimatePresence>
        </motion.ul>
        {shown.length === 0 && (
          <p className="rounded-[14px] border-[1.5px] border-dashed border-line-2 p-5 text-center text-sm text-ink-2">
            {list === 'returns' ? 'No returns. Use Return next to any item to send it back.' : list === 'active' ? 'Nothing on the way right now.' : 'No past orders yet.'}
          </p>
        )}
      </motion.aside>

      {selected ? (
        <OrderDetail key={selected.number} order={selected} />
      ) : (
        <div className="flex flex-col items-center gap-3 rounded-2xl border border-line bg-surface px-6 py-16 text-center">
          <h2 className="text-h2">No orders here</h2>
          <p className="text-ink-2">When you place an order it shows up here with live tracking.</p>
          <Link to="/" className={buttonVariants({ variant: 'ink' })}>
            Start shopping
          </Link>
        </div>
      )}
    </div>
  )
}
