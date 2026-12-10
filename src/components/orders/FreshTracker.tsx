import { Bike, Check, MessageSquare, Phone, Store } from 'lucide-react'
import { animate, AnimatePresence, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react'
import { useEffect, useRef, useState } from 'react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import { DELIVERY, DEMO_ORDER, type Vendor } from '@/data/catalog'
import { ease } from '@/lib/motion'
import { freshSteps, type Step } from '@/lib/orders'
import { cn } from '@/lib/utils'
import type { Order } from '@/store/orders'

/** Route from the shop's drop-off point to the door; the rider rides the first part of it. */
const ROUTE = 'M70 330 L160 318 L176 210 L290 196 L284 140 L405 150 L412 96'
const RIDE = 'M70 330 L160 318 L176 210 L290 196 L284 140'
const DEST = { x: 412, y: 96 }
const START = { x: 70, y: 330 }

function RiderMap({ moving, label }: { moving: boolean; label: string }) {
  const reduce = useReducedMotion()
  const ride = useRef<SVGPathElement>(null)
  const progress = useMotionValue(0)

  // The path only exists after mount, so place the rider here (a still point under reduced motion).
  useEffect(() => {
    if (!moving) return
    if (reduce) {
      progress.set(0.55)
      return
    }
    const controls = animate(progress, [0, 1], { duration: 9, ease: 'easeInOut', repeat: Infinity, repeatType: 'reverse' })
    return () => controls.stop()
  }, [moving, reduce, progress])

  const point = (p: number) => {
    const path = ride.current
    if (!path) return START
    return path.getPointAtLength(p * path.getTotalLength())
  }
  const x = useTransform(progress, (p) => point(p).x)
  const y = useTransform(progress, (p) => point(p).y)

  return (
    <svg viewBox="0 0 600 380" preserveAspectRatio="xMidYMid slice" role="img" aria-label={label} className="absolute inset-0 size-full">
      {/* streets */}
      <g fill="none" className="stroke-surface" strokeWidth="14" strokeLinecap="round">
        <path d="M-20 300 L620 220" />
        <path d="M120 -20 L180 400" />
        <path d="M380 -20 L420 400" />
        <path d="M-20 90 L620 140" />
      </g>
      <g fill="none" className="stroke-paper" strokeWidth="7">
        <path d="M260 -20 L290 400" />
        <path d="M-20 200 L620 180" />
        <path d="M500 -20 L540 400" />
      </g>
      <rect x="296" y="14" width="78" height="80" rx="12" className="fill-green-soft" />
      <text x="335" y="48" textAnchor="middle" className="fill-ink-3 font-sans text-[10px]">
        <tspan x="335">Viharamahadevi</tspan>
        <tspan x="335" dy="13">Park</tspan>
      </text>
      <path d="M-20 360 Q 30 330 60 380" className="fill-blue/15" />
      <text x="300" y="296" className="fill-ink-4 font-sans text-[11px]" transform="rotate(-7 300 296)">
        Galle Road
      </text>

      {/* route: dashes flow towards the door */}
      <motion.path
        d={ROUTE}
        fill="none"
        className="stroke-ink"
        strokeWidth="4"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeDasharray="10 8"
        initial={{ strokeDashoffset: 0 }}
        animate={reduce ? undefined : { strokeDashoffset: -18 }}
        transition={{ duration: 1.2, ease: 'linear', repeat: Infinity }}
      />
      <path ref={ride} d={RIDE} fill="none" stroke="none" />

      {/* shop drop-off */}
      <g transform={`translate(${START.x} ${START.y})`}>
        <circle r="9" className="fill-surface stroke-ink" strokeWidth="3" />
      </g>

      {/* destination with a ping */}
      <motion.circle
        cx={DEST.x}
        cy={DEST.y}
        r="18"
        className="fill-red"
        style={{ transformBox: 'fill-box', transformOrigin: 'center' }}
        initial={{ scale: 0.5, opacity: 0.5 }}
        animate={reduce ? { opacity: 0.2 } : { scale: [0.5, 1.8], opacity: [0.5, 0] }}
        transition={{ duration: 1.8, ease: 'easeOut', repeat: Infinity }}
      />
      <circle cx={DEST.x} cy={DEST.y} r="10" className="fill-red stroke-surface" strokeWidth="3" />

      {/* rider */}
      <motion.g style={{ x, y }}>
        <circle r="15" className={moving ? 'fill-green stroke-surface' : 'fill-ink-3 stroke-surface'} strokeWidth="3" />
        <path d="M-6 -1h8l3 3v3h-11z" className="fill-surface" />
      </motion.g>
    </svg>
  )
}

function Timeline({ steps }: { steps: Step[] }) {
  return (
    <ol className="mt-[18px] flex flex-col">
      {steps.map((s, i) => (
        <li key={s.title} className="flex min-h-[58px] items-start gap-3.5" aria-current={s.state === 'current' ? 'step' : undefined}>
          <span aria-hidden="true" className="flex flex-col items-center self-stretch">
            <motion.span
              initial={{ scale: 0.6, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.1 * i, duration: 0.3, ease }}
              className={cn(
                'size-[18px] shrink-0 rounded-full border-[3px]',
                s.state === 'done' && 'border-ink bg-ink',
                s.state === 'current' && 'border-green-soft bg-green ring-2 ring-green/25',
                s.state === 'next' && 'border-line-2 bg-surface',
              )}
            />
            {i < steps.length - 1 && <span className={cn('w-0.5 flex-1', s.state === 'done' ? 'bg-ink' : 'bg-line-2')} />}
          </span>
          <span className="flex flex-col pb-3.5">
            <b className={cn('text-sm', s.state === 'next' && 'text-ink-3')}>
              {s.title}
              {s.state === 'done' && <span className="sr-only"> (done)</span>}
              {s.state === 'current' && <span className="sr-only"> (now)</span>}
            </b>
            <span className="text-xs text-ink-3">{s.detail}</span>
          </span>
        </li>
      ))}
    </ol>
  )
}

/** Minutes until the rider arrives, counting down once a minute. */
function useEta(start: number, running: boolean) {
  const [mins, setMins] = useState(start)
  useEffect(() => {
    if (!running) return
    const t = window.setInterval(() => setMins((m) => Math.max(0, m - 1)), 60_000)
    return () => window.clearInterval(t)
  }, [running])
  return mins
}

/** Pola Fresh shipment: live map + rider bar, ETA card with the step timeline. */
export function FreshTracker({ order, shop, items }: { order: Order; shop?: Vendor; items: number }) {
  const out = order.stage === 'out'
  const rider = DEMO_ORDER.freshShipment
  const mins = useEta(rider.etaMinutes, out)
  const km = Math.max(0.2, mins * 0.15).toFixed(1)
  const [gate, setGate] = useState(false)
  const label = out ? `Map: ${rider.rider} is on Galle Road, about ${km} km away` : `Map: ${shop?.name ?? 'The shop'} is packing your order`

  return (
    <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
      <div className="relative min-h-[340px] overflow-hidden rounded-2xl border border-line bg-sunken sm:min-h-[380px]">
        <RiderMap moving={out} label={label} />
        <div className="absolute inset-x-3.5 bottom-3.5 flex items-center gap-3 rounded-[14px] bg-surface px-3.5 py-3 shadow-pop">
          <span className={cn('grid size-[42px] shrink-0 place-items-center rounded-full', out ? 'bg-green-soft text-green' : 'bg-sunken text-ink-2')}>
            {out ? <Bike aria-hidden="true" className="size-5" /> : <Store aria-hidden="true" className="size-5" />}
          </span>
          <div className="flex min-w-0 flex-1 flex-col">
            <b className="truncate text-sm">{out ? `${rider.rider} is on Galle Road` : `${shop?.name ?? 'The shop'} is packing your order`}</b>
            <span className="truncate text-xs text-ink-3">{out ? `${rider.vehicle} · ${km} km away` : `A rider picks it up at 5 pm · ${items} ${items === 1 ? 'item' : 'items'}`}</span>
          </div>
          {out && (
            <>
              <Button size="icon" variant="green" aria-label={`Call ${rider.rider}`} className="rounded-full" onClick={() => toast(`Calling ${rider.rider}…`, { description: 'Calls go through Pola, so your number stays private.' })}>
                <Phone aria-hidden="true" className="size-[18px]" />
              </Button>
              <Button size="icon" variant="outline" aria-label={`Message ${rider.rider}`} className="rounded-full" onClick={() => toast(`Message sent to ${rider.rider}`, { description: '“Please ring the bell when you arrive.”' })}>
                <MessageSquare aria-hidden="true" className="size-[18px]" />
              </Button>
            </>
          )}
        </div>
      </div>

      <div className="flex flex-col gap-1 rounded-2xl border border-line bg-surface p-[22px]">
        <span className="text-xs text-ink-3">{out ? 'Estimated arrival' : 'Delivery slot'}</span>
        {out ? (
          <span className="price flex items-baseline gap-2 text-[44px] leading-none" aria-live="polite">
            {mins > 0 ? (
              <>
                <span className="relative inline-grid overflow-hidden">
                  <AnimatePresence mode="popLayout" initial={false}>
                    <motion.span key={mins} initial={{ y: '-100%' }} animate={{ y: 0 }} exit={{ y: '100%' }} transition={{ duration: 0.35, ease }}>
                      {mins}
                    </motion.span>
                  </AnimatePresence>
                </span>
                min
              </>
            ) : (
              'Arriving now'
            )}
          </span>
        ) : (
          <span className="price text-[34px] leading-tight">{order.freshSlot ?? `Tonight ${DELIVERY.freshSlot}`}</span>
        )}
        <span className="text-sm font-semibold text-green">{out ? `On time · slot ${rider.slot}` : `Packed cold before ${DELIVERY.freshCutoff}`}</span>

        <Timeline steps={freshSteps(order, shop)} />

        <div className="mt-auto flex gap-2 pt-2">
          <Button
            variant="outline"
            size="sm"
            className="flex-1"
            aria-pressed={gate}
            onClick={() => {
              setGate((g) => !g)
              toast(gate ? 'Hand it to me' : 'Leave at gate', { description: gate ? 'The rider will ring and wait.' : 'The rider will leave it at the gate and send a photo.' })
            }}
          >
            {gate && <Check aria-hidden="true" className="text-green" />}
            Leave at gate
          </Button>
          <Button variant="outline" size="sm" className="flex-1" onClick={() => toast('Change slot', { description: 'Slots can be changed until 2 pm. Tonight 7–9 pm still has room.' })}>
            Change slot
          </Button>
        </div>
      </div>
    </div>
  )
}
