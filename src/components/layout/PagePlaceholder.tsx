import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { rise } from '@/lib/motion'

const ROUTES = [
  { to: '/', label: 'Home' },
  { to: '/aisle/groceries', label: 'Aisle · Groceries' },
  { to: '/p/handloom-linen-shirt', label: 'Product · Linen shirt' },
  { to: '/shop/spice', label: 'Shop · Kandy Spice Co.' },
  { to: '/search?q=spice', label: 'Search' },
  { to: '/cart', label: 'Cart' },
  { to: '/checkout', label: 'Checkout' },
  { to: '/orders', label: 'Orders' },
  { to: '/seller', label: 'Seller · Dashboard' },
  { to: '/seller/products/new', label: 'Seller · Add product' },
  { to: '/credits', label: 'Credits' },
]

/** Temporary stand-in for a page that has not been built yet. */
export function PagePlaceholder({
  kicker,
  title,
  reference,
  children,
}: {
  kicker: string
  title: string
  /** Approved design file in reference/ */
  reference?: string
  children?: ReactNode
}) {
  return (
    <main className="mx-auto w-full max-w-[1320px] px-5 py-16 md:px-10 md:py-24">
      <motion.div initial="hidden" animate="show" variants={rise} className="max-w-2xl">
        <p className="mono-label flex items-center gap-2.5 text-ink-3">
          <span aria-hidden className="h-px w-[18px] bg-ink-3" />
          {kicker}
        </p>
        <h1 className="text-d2 mt-4">{title}</h1>
        <p className="mt-4 text-ink-2">
          Placeholder — this page is not built yet.
          {reference && (
            <>
              {' '}Design: <span className="font-mono text-[13px]">reference/{reference}</span>
            </>
          )}
        </p>
        {children && <div className="mt-6">{children}</div>}
      </motion.div>

      <nav aria-label="All pages" className="mt-14 border-t border-dashed border-line-2 pt-6">
        <ul className="flex flex-wrap gap-x-5 gap-y-2 text-[13.5px] font-medium">
          {ROUTES.map((r) => (
            <li key={r.to}>
              <Link to={r.to} className="text-ink-2 underline-offset-4 hover:text-ink hover:underline">
                {r.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>
    </main>
  )
}
