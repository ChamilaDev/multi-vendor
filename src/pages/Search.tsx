import { Star } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { Breadcrumb } from '@/components/shop/Breadcrumb'
import { Results } from '@/components/shop/Results'
import { VendorDot } from '@/components/shop/VendorBadge'
import { Chip } from '@/components/ui/chip'
import { Kicker } from '@/components/ui/kicker'
import { AISLES, VENDORS } from '@/data/catalog'
import { searchProducts, searchShops } from '@/lib/filters'
import { rise } from '@/lib/motion'
import { useFilters } from '@/lib/useFilters'

const SUGGESTIONS = ['curry', 'linen', 'tea', 'serum', 'coconut']

/** /search?q= — the aisle results layout over products (and shops) whose name matches. */
export default function Search() {
  const { params, filters, set } = useFilters()
  const q = (params.get('q') ?? '').trim()
  const browseShops = params.get('shops') === '1'

  const pool = searchProducts(q)
  const shops = browseShops ? VENDORS : searchShops(q)
  const aisles = AISLES.map((a) => ({ ...a, n: pool.filter((p) => p.aisle === a.id).length })).filter((a) => a.n > 0)
  const aisle = aisles.find((a) => a.id === filters.aisle) ?? null
  const facet = aisle ? pool.filter((p) => p.aisle === aisle.id) : pool
  const f = { ...filters, aisle: aisle?.id ?? null, sub: null }

  const title = q ? `Results for “${q}”` : browseShops ? 'Every shop on Pola' : filters.sale ? 'On sale today' : 'Everything on Pola'
  const where = aisle ? ` in ${aisle.name.toLowerCase()}` : ''

  return (
    <>
      <div className="wrap pt-[22px]">
        <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Search' }]} />
        <motion.div variants={rise} initial="hidden" animate="show" custom={0} className="mt-4 flex flex-col gap-2">
          <Kicker>Search</Kicker>
          <h1 className="text-d2 break-words">{title}</h1>
          <p className="text-ink-2">
            {pool.length} {pool.length === 1 ? 'product' : 'products'}
            {shops.length > 0 && ` and ${shops.length} ${shops.length === 1 ? 'shop' : 'shops'}`}
            {q ? ' match by name.' : '.'}
          </p>
        </motion.div>

        {shops.length > 0 && (
          <motion.section variants={rise} initial="hidden" animate="show" custom={0.05} aria-label="Matching shops" className="mt-5">
            <h2 className="mono-label mb-2.5 text-ink-3">Shops</h2>
            <ul className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
              {shops.map((v) => (
                <li key={v.id}>
                  <Link to={`/shop/${v.id}`} className="flex items-center gap-3 rounded-xl border border-line bg-surface p-3 transition-[translate,box-shadow] duration-300 hover:-translate-y-0.5 hover:shadow-pop">
                    <VendorDot vendor={v} size={38} />
                    <span className="flex min-w-0 flex-1 flex-col">
                      <b className="truncate text-sm">{v.name}</b>
                      <span className="truncate text-xs text-ink-3">{v.location}</span>
                    </span>
                    <span className="inline-flex items-center gap-1 text-xs text-ink-3">
                      <Star aria-hidden="true" className="size-3 fill-star text-star" strokeWidth={0} />
                      <b className="text-ink">{v.rating.toFixed(1)}</b>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </motion.section>
        )}

        {aisles.length > 1 && (
          <motion.div variants={rise} initial="hidden" animate="show" custom={0.07} role="group" aria-label="Aisles" className="mt-[22px] flex flex-wrap gap-2">
            <Chip selected={!aisle} count={pool.length} onClick={() => set({ aisle: null })}>
              All aisles
            </Chip>
            {aisles.map((a) => (
              <Chip key={a.id} selected={aisle?.id === a.id} count={a.n} onClick={() => set({ aisle: a.id })}>
                {a.name}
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
          label={q ? `for “${q}”${where}` : `on Pola${where}`}
          emptyPool={
            <div className="flex flex-col items-center gap-3 rounded-2xl border-[1.5px] border-dashed border-line-2 px-5 py-[60px] text-center">
              <b className="text-h2">Nothing matches “{q}”</b>
              <span className="text-ink-2">Check the spelling, or try one of these:</span>
              <div className="flex flex-wrap justify-center gap-2">
                {SUGGESTIONS.map((s) => (
                  <Link key={s} to={`/search?q=${s}`} className="inline-flex h-[34px] items-center rounded-full border-[1.5px] border-line-2 bg-surface px-3.5 text-[13.5px] font-semibold hover:border-ink">
                    {s}
                  </Link>
                ))}
              </div>
            </div>
          }
        />
      </motion.div>
    </>
  )
}
