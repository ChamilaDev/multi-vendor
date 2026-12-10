import type { CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'

import { Logo } from './Logo'

const COLUMNS: { title: string; links: [string, string][] }[] = [
  {
    title: 'Shop',
    links: [
      ['Groceries', '/aisle/groceries'],
      ['Fashion', '/aisle/fashion'],
      ['Beauty', '/aisle/beauty'],
      ['Home & Living', '/aisle/home-living'],
      ['Electronics', '/aisle/electronics'],
    ],
  },
  {
    title: 'Help',
    links: [
      ['Track an order', '/orders'],
      ['Returns & refunds', '/help/returns'],
      ['Delivery areas', '/help/delivery'],
      ['Payment options', '/help/payments'],
      ['Contact us', '/help/contact'],
    ],
  },
  {
    title: 'Sellers',
    links: [
      ['Seller centre', '/seller'],
      ['Open a shop', '/seller'],
      ['Fees', '/sellers/fees'],
      ['Seller stories', '/sellers/stories'],
    ],
  },
  {
    title: 'Pola',
    links: [
      ['About', '/about'],
      ['Careers', '/careers'],
      ['Press', '/press'],
      ['Terms', '/terms'],
      ['Privacy', '/privacy'],
      ['Photo credits', '/credits'],
    ],
  },
]

const PAYMENTS = ['Visa', 'Mastercard', 'Cash on delivery', 'Bank transfer']

export function SiteFooter() {
  return (
    <footer className="mt-auto bg-ink text-night-soft">
      {/* Awning edge: red / paper scallops */}
      <div className="awning" style={{ '--c1': 'var(--red)', '--c2': 'var(--paper)' } as CSSProperties} aria-hidden="true" />
      <div className="wrap pt-14 pb-7">
        <div className="grid grid-cols-2 gap-8 md:grid-cols-3 lg:grid-cols-[1.4fr_repeat(4,minmax(0,1fr))]">
          <div className="col-span-2 flex flex-col gap-3.5 md:col-span-3 lg:col-span-1">
            <Logo dark />
            <p className="max-w-[300px] text-[13.5px] leading-[1.6]">
              One cart for the whole market. Independent sellers from across Sri Lanka, delivered together.
            </p>
            <form
              className="mt-1.5 flex h-[46px] max-w-[320px] items-center gap-2 rounded-lg bg-night-2 pr-1.5 pl-3.5 focus-within:ring-2 focus-within:ring-night-text/40"
              onSubmit={(e) => {
                e.preventDefault()
                e.currentTarget.reset()
                toast.success('You’re on the list', { description: 'Weekly deals arrive every Friday morning.' })
              }}
            >
              <input
                type="email"
                name="email"
                required
                placeholder="Your email for weekly deals"
                aria-label="Email for weekly deals"
                autoComplete="email"
                className="min-w-0 flex-1 bg-transparent text-sm text-white outline-none placeholder:text-night-muted"
              />
              <Button type="submit" variant="red" size="sm">
                Join
              </Button>
            </form>
          </div>

          {COLUMNS.map((col) => (
            <nav key={col.title} aria-label={col.title} className="flex flex-col gap-2.5 text-[13.5px]">
              <b className="text-white">{col.title}</b>
              {col.links.map(([label, to]) => (
                <Link key={label} to={to} className="self-start rounded-sm transition-colors hover:text-white">
                  {label}
                </Link>
              ))}
            </nav>
          ))}
        </div>

        <hr className="mt-10 mb-5 border-night-line" />
        <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-night-muted">
          <span>© 2027 Pola Marketplace (Pvt) Ltd · Colombo</span>
          <ul className="flex flex-wrap gap-2" aria-label="Ways to pay">
            {PAYMENTS.map((p) => (
              <li key={p} className="inline-flex h-[22px] items-center rounded-sm bg-night-2 px-[7px] text-[11.5px] font-bold tracking-[.01em] text-night-soft">
                {p}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </footer>
  )
}
