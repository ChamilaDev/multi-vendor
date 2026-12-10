import { AlarmClock, Bell, CircleCheck, Plus } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { BestSellers } from '@/components/seller/BestSellers'
import { KpiCard } from '@/components/seller/KpiCard'
import { LowStock } from '@/components/seller/LowStock'
import { OrdersToShip } from '@/components/seller/OrdersToShip'
import { PayoutCard } from '@/components/seller/PayoutCard'
import { ReviewsToAnswer } from '@/components/seller/ReviewsToAnswer'
import { SalesChart } from '@/components/seller/SalesChart'
import { Button, buttonVariants } from '@/components/ui/button'
import { Segmented } from '@/components/ui/segmented'
import { SELLER } from '@/data/catalog'
import { KPIS, type Range } from '@/data/seller'
import { rise } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useToShip } from '@/store/seller'

function greeting(d: Date) {
  const h = d.getHours()
  return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
}

const up = (delay: number) => ({ variants: rise, initial: 'hidden', animate: 'show', custom: delay }) as const

export default function Dashboard() {
  const [range, setRange] = useState<Range>('week')
  const toShip = useToShip()
  const first = SELLER.owner.split(' ')[0]
  // Read the clock once per visit.
  const [now] = useState(() => new Date())
  const today = now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })

  return (
    <>
      <header className="flex flex-wrap items-center gap-3.5 border-b border-line bg-surface px-[18px] py-4 sm:px-8 sm:py-5">
        <div className="flex min-w-[200px] flex-1 flex-col">
          <span className="text-xs text-ink-3">{today}</span>
          <h1 className="font-display text-[26px] leading-tight font-bold tracking-[-.025em]">
            {greeting(now)}, {first}
          </h1>
        </div>
        <Segmented
          aria-label="Date range"
          value={range}
          onValueChange={setRange}
          options={[
            { value: 'today', label: 'Today' },
            { value: 'week', label: 'This week' },
            { value: 'month', label: 'This month' },
          ]}
        />
        <Button
          variant="outline"
          size="icon"
          aria-label="Notifications, 3 new"
          className="relative"
          onClick={() => toast('3 new notifications', { description: '2 new orders and a question about the gift box.' })}
        >
          <Bell aria-hidden="true" />
          <span aria-hidden="true" className="absolute top-2 right-2.5 size-2 rounded-full border-2 border-surface bg-red" />
        </Button>
        <Link to="/seller/products/new" className={buttonVariants({ variant: 'ink' })}>
          <Plus aria-hidden="true" className="size-4" />
          Add product
        </Link>
      </header>

      <div className="flex flex-col gap-[22px] px-[18px] pt-[26px] pb-12 sm:px-8">
        <motion.div
          {...up(0)}
          role="status"
          className={cn('flex flex-wrap items-center gap-3.5 rounded-[14px] px-[18px] py-3.5 transition-colors duration-300', toShip ? 'bg-amber-soft text-amber' : 'bg-green-soft text-green')}
        >
          <span className={cn('grid size-9 shrink-0 place-items-center rounded-[10px]', toShip ? 'bg-amber/15' : 'bg-green/15')}>
            {toShip ? <AlarmClock aria-hidden="true" className="size-5" /> : <CircleCheck aria-hidden="true" className="size-5" />}
          </span>
          <div className="flex min-w-[220px] flex-1 flex-col">
            <b className="text-sm text-ink">
              {toShip
                ? `${toShip} ${toShip === 1 ? 'order' : 'orders'} must be packed before courier pickup at ${SELLER.pickupTime}`
                : `All orders packed. The courier picks up at ${SELLER.pickupTime}.`}
            </b>
            <span className="text-xs text-ink-2">{toShip ? 'Late handovers lower your shop health score.' : 'Nice work. Your on-time rate stays at 98%.'}</span>
          </div>
          {toShip > 0 && (
            <a href="#orders" className={buttonVariants({ variant: 'ink', size: 'sm' })}>
              Start packing
            </a>
          )}
        </motion.div>

        <motion.div {...up(0.06)} aria-label={`Key numbers, ${range === 'today' ? 'today' : range === 'week' ? 'this week' : 'this month'}`} role="group" className="grid grid-cols-2 gap-3.5 xl:grid-cols-4">
          {KPIS[range].map((k) => (
            <KpiCard key={k.label} kpi={k} />
          ))}
        </motion.div>

        <motion.div {...up(0.12)} className="grid gap-[18px] xl:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <SalesChart />
          <PayoutCard />
        </motion.div>

        <motion.div {...up(0.18)}>
          <OrdersToShip id="orders" />
        </motion.div>

        <motion.div {...up(0.24)} className="grid gap-[18px] md:grid-cols-2 xl:grid-cols-3">
          <LowStock id="low-stock" />
          <BestSellers />
          <ReviewsToAnswer id="reviews" />
        </motion.div>
      </div>
    </>
  )
}
