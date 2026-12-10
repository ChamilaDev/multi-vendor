import { ArrowRight, Truck } from 'lucide-react'
import { motion } from 'motion/react'
import { Link, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Breadcrumb } from '@/components/shop/Breadcrumb'
import { ProductImage } from '@/components/shop/ProductImage'
import { Results } from '@/components/shop/Results'
import { Button, buttonVariants } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Kicker } from '@/components/ui/kicker'
import { AISLES, DELIVERY, TONES } from '@/data/catalog'
import { aisleProducts, subsFor } from '@/lib/filters'
import { rise } from '@/lib/motion'
import { vendorById } from '@/lib/selectors'
import { useFilters } from '@/lib/useFilters'
import { cn } from '@/lib/utils'
import NotFound from '@/pages/NotFound'

const spice = vendorById('spice')

/** Kandy Spice Co. promo card (2 columns) at the top of the grocery grid. */
function SpicePromo() {
  if (!spice) return null
  return (
    <Link
      to="/shop/spice"
      className="group/card relative flex h-full min-h-[300px] flex-col gap-2.5 overflow-hidden rounded-2xl p-[26px] text-white transition-[translate,box-shadow] duration-300 hover:-translate-y-[3px] hover:shadow-pop"
      style={{ backgroundColor: spice.color }}
    >
      <span className="mono-label text-white/75">{spice.name}</span>
      <b className="relative max-w-[300px] font-display text-[clamp(28px,2.6vw,34px)] leading-none tracking-[-.03em]">Two for one on every curry blend.</b>
      <span className="relative text-[13.5px] text-white/85">Until Sunday. Mix and match.</span>
      <span className={cn(buttonVariants({ size: 'sm' }), 'relative mt-auto self-start bg-white hover:bg-paper')} style={{ color: spice.color }}>
        Visit the shop
        <ArrowRight aria-hidden="true" className="size-4" />
      </span>
      <ProductImage
        src="/images/scenes/spice-promo.jpg"
        alt=""
        tone={TONES.grocery}
        sizes="210px"
        className="absolute -right-5 -bottom-5 size-[180px] rounded-full sm:size-[210px]"
      />
    </Link>
  )
}

export default function Aisle() {
  const { id = '' } = useParams()
  const { filters, set } = useFilters()
  const aisle = AISLES.find((a) => a.id === id)
  if (!aisle) return <NotFound />

  const groceries = aisle.id === 'groceries'
  const fresh = AISLES.find((a) => a.id === 'fresh')
  const title = groceries ? 'Groceries & Fresh' : aisle.name
  const kicker = groceries && fresh ? `Aisle ${aisle.number} + ${fresh.number}` : `Aisle ${aisle.number}`
  const total = aisle.productCount + (groceries && fresh ? fresh.productCount : 0)

  const pool = aisleProducts(aisle.id)
  const subs = subsFor(pool)
  const sub = subs.find((s) => s.id === filters.sub) ?? null
  const facet = sub ? pool.filter((p) => p.sub === sub.id) : pool
  const f = { ...filters, sub: sub?.id ?? null }
  const label = sub ? `in ${sub.name.toLowerCase()}` : `in all ${title.toLowerCase()}`

  return (
    <>
      <div className="wrap pt-[22px]">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Aisles' }, { label: title }]} />
        <motion.div variants={rise} initial="hidden" animate="show" custom={0} className="mt-4 flex flex-wrap items-end justify-between gap-5">
          <div className="flex flex-col gap-2">
            <Kicker>{kicker}</Kicker>
            <h1 className="text-d2">{title}</h1>
            <p className="text-ink-2">
              {total.toLocaleString('en-US')} products{groceries ? ' from 214 shops' : ' from independent shops across Sri Lanka'}.
              {(groceries || aisle.id === 'fresh') && ` Fresh orders before ${DELIVERY.freshCutoff} arrive the same evening.`}
            </p>
          </div>
          <div className="flex items-center gap-3 rounded-xl bg-green-soft px-4 py-3 text-green">
            <Truck aria-hidden="true" className="size-5" />
            <div className="flex flex-col">
              <b className="text-[13.5px]">Delivering to Colombo 05</b>
              <span className="text-xs">Next slot: today, {DELIVERY.freshSlot}</span>
            </div>
            <Button variant="ghost" size="sm" className="text-green hover:bg-green/10 hover:text-green" onClick={() => toast('Delivering to Colombo 05', { description: 'Other delivery areas arrive with accounts.' })}>
              Change
            </Button>
          </div>
        </motion.div>

        {subs.length > 0 && (
          <motion.div variants={rise} initial="hidden" animate="show" custom={0.07} role="group" aria-label="Sub-categories" className="mt-[22px] flex flex-wrap gap-2">
            <Chip selected={!sub} count={total} onClick={() => set({ sub: null })}>
              All
            </Chip>
            {subs.map((s) => (
              <Chip key={s.id} selected={sub?.id === s.id} count={s.count} onClick={() => set({ sub: s.id })}>
                {s.name}
              </Chip>
            ))}
          </motion.div>
        )}
      </div>

      <motion.div variants={rise} initial="hidden" animate="show" custom={0.14}>
        <Results
          pool={facet}
          filters={f}
          set={set}
          label={label}
          promo={groceries ? <SpicePromo /> : undefined}
          emptyPool={
            <div className="flex flex-col items-center gap-2.5 rounded-2xl border-[1.5px] border-dashed border-line-2 px-5 py-[60px] text-center">
              <b className="text-h2">This aisle is still being stocked</b>
              <span className="text-ink-2">Our {aisle.name.toLowerCase()} sellers are setting up. Groceries are open now.</span>
              <Link to="/aisle/groceries" className={cn(buttonVariants(), 'mt-1')}>
                Shop groceries
              </Link>
            </div>
          }
        />
      </motion.div>
    </>
  )
}
