import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useState } from 'react'

import { tick } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** Seconds left until the next local midnight, updated every second. */
function useSecondsToMidnight() {
  const [now, setNow] = useState(() => Date.now())
  useEffect(() => {
    const t = window.setInterval(() => setNow(Date.now()), 1000)
    return () => window.clearInterval(t)
  }, [])
  const midnight = new Date(now)
  midnight.setHours(24, 0, 0, 0)
  return Math.max(0, Math.floor((midnight.getTime() - now) / 1000))
}

const pad = (n: number) => String(n).padStart(2, '0')

/** Red hours / min / sec boxes counting down to midnight; each value slides in when it changes. */
export function Countdown({ label = 'Ends in', className }: { label?: string; className?: string }) {
  const left = useSecondsToMidnight()
  const h = Math.floor(left / 3600)
  const m = Math.floor((left % 3600) / 60)
  const s = left % 60
  const parts: [string, string][] = [
    [pad(h), 'hrs'],
    [pad(m), 'min'],
    [pad(s), 'sec'],
  ]

  return (
    <div role="timer" aria-label={`Deals end in ${h} hours ${m} minutes`} className={cn('flex items-start gap-1.5', className)}>
      <span className="mono-label mt-[15px] mr-1 text-ink-3">{label}</span>
      {parts.map(([v, unit]) => (
        <span key={unit} aria-hidden="true" className="flex flex-col items-center">
          <span className="price relative grid h-[46px] min-w-12 place-items-center overflow-hidden rounded-lg bg-red text-[22px] text-white">
            <AnimatePresence initial={false} mode="popLayout">
              <motion.span key={v} initial={tick.initial} animate={tick.animate} exit={{ y: '60%', opacity: 0 }} transition={tick.transition} className="block">
                {v}
              </motion.span>
            </AnimatePresence>
          </span>
          <span className="mono-label mt-1 text-[10px] text-ink-3">{unit}</span>
        </span>
      ))}
    </div>
  )
}
