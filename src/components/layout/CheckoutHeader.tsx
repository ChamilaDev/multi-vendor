import { Check, ShieldCheck } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

import { Logo } from './Logo'

const STEPS = [
  { label: 'Cart', to: '/cart' },
  { label: 'Checkout', to: '/checkout' },
  { label: 'Done', to: null },
] as const

/** Logo · Cart → Checkout → Done · Secure checkout. `step` is 1-based. */
export function CheckoutHeader({ step = 2 }: { step?: 1 | 2 | 3 }) {
  return (
    <header className="relative z-20 border-b border-line bg-surface">
      <div className="wrap flex h-16 items-center gap-6 lg:h-[76px]">
        <Logo />
        <ol aria-label="Checkout steps" className="mx-auto hidden items-center gap-2.5 md:flex">
          {STEPS.map((s, i) => {
            const n = i + 1
            const done = n < step
            const current = n === step
            const dot = (
              <span
                className={cn(
                  'grid size-6 place-items-center rounded-full text-xs',
                  done && 'bg-ink text-white',
                  current && 'bg-red text-white',
                  !done && !current && 'border-[1.5px] border-line-2',
                )}
              >
                {done ? <Check aria-hidden="true" className="size-3" strokeWidth={2.4} /> : n}
              </span>
            )
            return (
              <Fragment key={s.label}>
                {i > 0 && <li aria-hidden="true" className={cn('h-[1.5px] w-10', n <= step ? 'bg-ink' : 'bg-line-2')} />}
                <li aria-current={current ? 'step' : undefined} className={cn('text-[13.5px]', current ? 'font-bold' : 'font-semibold', !done && !current && 'text-ink-3')}>
                  {done && s.to ? (
                    <Link to={s.to} className="inline-flex items-center gap-2 rounded-sm hover:underline">
                      {dot}
                      {s.label}
                      <span className="sr-only"> (done)</span>
                    </Link>
                  ) : (
                    <span className="inline-flex items-center gap-2">
                      {dot}
                      {s.label}
                    </span>
                  )}
                </li>
              </Fragment>
            )
          })}
        </ol>
        <span className="ml-auto inline-flex items-center gap-2 text-[13.5px] text-ink-2 md:ml-0">
          <ShieldCheck aria-hidden="true" className="size-[18px]" />
          Secure checkout
        </span>
      </div>
    </header>
  )
}
