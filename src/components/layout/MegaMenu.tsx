import { ArrowRight, ChevronRight } from 'lucide-react'
import { motion } from 'motion/react'
import { useState } from 'react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { MEGA, slugify } from '@/data/nav'
import { drop } from '@/lib/motion'
import { cn } from '@/lib/utils'

interface MegaMenuProps {
  id: string
  onNavigate: () => void
}

/** Full-width panel under the header: aisle list (hover selects) · sub-categories in 3 columns · promo card. */
export function MegaMenu({ id, onNavigate }: MegaMenuProps) {
  const [current, setCurrent] = useState(MEGA[0].id)
  const aisle = MEGA.find((m) => m.id === current) ?? MEGA[0]

  return (
    <motion.div
      id={id}
      variants={drop}
      initial="hidden"
      animate="show"
      exit="exit"
      className="absolute inset-x-0 top-full border-b border-line bg-surface shadow-pop"
    >
      <div className="wrap grid grid-cols-[220px_minmax(0,1fr)_300px] gap-7 pt-[22px] pb-[26px]">
        <ul className="flex flex-col gap-0.5 border-r border-line pr-3.5" aria-label="Aisles">
          {MEGA.map((m) => {
            const on = m.id === current
            return (
              <li key={m.id}>
                <button
                  type="button"
                  aria-pressed={on}
                  onMouseEnter={() => setCurrent(m.id)}
                  onFocus={() => setCurrent(m.id)}
                  onClick={() => setCurrent(m.id)}
                  className={cn(
                    'flex h-10 w-full cursor-pointer items-center justify-between rounded-md px-3 text-left text-[14.5px] transition-colors',
                    on ? 'bg-sunken font-bold text-ink' : 'font-medium text-ink-2 hover:bg-sunken',
                  )}
                >
                  {m.title}
                  <ChevronRight aria-hidden="true" className="size-3.5" />
                </button>
              </li>
            )
          })}
        </ul>

        <div className="flex flex-col gap-3.5">
          <div className="flex items-center justify-between">
            <h2 className="text-h2">{aisle.title}</h2>
            <Link to={`/aisle/${aisle.id}`} onClick={onNavigate} className="inline-flex items-center gap-1.5 rounded-sm text-[13.5px] font-semibold hover:underline">
              See the whole aisle
              <ArrowRight aria-hidden="true" className="size-3.5" />
            </Link>
          </div>
          <ul className="grid grid-cols-3 gap-x-5 gap-y-2">
            {aisle.subs.map((s) => (
              <li key={s}>
                <Link
                  to={`/aisle/${aisle.id}?sub=${slugify(s)}`}
                  onClick={onNavigate}
                  className="block border-b border-dashed border-line py-1.5 text-[14.5px] text-ink-2 transition-colors hover:text-ink"
                >
                  {s}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="flex flex-col gap-2.5 rounded-xl bg-paper p-[18px]">
          <span className="mono-label text-ink-3">This week</span>
          <b className="font-display text-xl leading-[1.2] tracking-[-.01em]">{aisle.promo}</b>
          <Link to={`/aisle/${aisle.id}`} onClick={onNavigate} className={cn(buttonVariants({ size: 'sm' }), 'mt-auto self-start')}>
            Shop now
          </Link>
        </div>
      </div>
    </motion.div>
  )
}
