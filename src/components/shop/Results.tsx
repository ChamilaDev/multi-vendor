import { SlidersHorizontal } from 'lucide-react'
import { motion } from 'motion/react'
import { useState, type ReactNode } from 'react'

import { Button } from '@/components/ui/button'
import { Sheet, SheetClose, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import type { Product } from '@/data/catalog'
import { activeChips, applyFilters, CLEAR_ALL, type Filters } from '@/lib/filters'
import { ease } from '@/lib/motion'
import type { SetFilters } from '@/lib/useFilters'

import { ActiveFilters } from './ActiveFilters'
import { FilterSidebar } from './FilterSidebar'
import { ProductGrid, ProductList } from './ProductGrid'
import { SortSelect } from './SortSelect'
import { ViewToggle } from './ViewToggle'

const PAGE = 12

interface ResultsProps {
  /** Products in the current facet (sub-category or aisle chip), before the sidebar filters. */
  pool: Product[]
  filters: Filters
  set: SetFilters
  /** After "n products", e.g. "in all groceries". */
  label: string
  /** Promo card shown first (2 columns) when no filter is active. */
  promo?: ReactNode
  /** Shown instead of the grid when the facet itself has nothing in it. */
  emptyPool?: ReactNode
}

export function Results({ pool, filters: f, set, label, promo, emptyPool }: ResultsProps) {
  const results = applyFilters(pool, f)
  const chips = activeChips(f)
  const showPromo = promo !== undefined && chips.length === 0 && !f.sub && !f.aisle && f.view === 'grid'
  const page = showPromo ? PAGE + 2 : PAGE

  // "Load more" count resets whenever the filters (not sort or view) change.
  const resetKey = JSON.stringify({ ...f, sort: null, view: null, n: pool.length })
  const [more, setMore] = useState({ key: resetKey, n: page })
  const shown = more.key === resetKey ? more.n : page
  const visible = results.slice(0, shown)

  const clearAll = () => set(CLEAR_ALL)

  const sidebarHead = (
    <div className="flex items-center justify-between border-b-[1.5px] border-ink pb-3">
      <b className="text-h3 inline-flex items-center gap-2">
        <SlidersHorizontal aria-hidden="true" className="size-[18px]" />
        Filters
      </b>
      <Button variant="ghost" size="sm" onClick={clearAll} disabled={chips.length === 0}>
        Clear all
      </Button>
    </div>
  )

  return (
    <div className="wrap grid gap-8 pt-[26px] pb-[72px] lg:grid-cols-[260px_minmax(0,1fr)]">
      <aside aria-label="Filters" className="hidden flex-col lg:flex">
        {sidebarHead}
        <FilterSidebar pool={pool} filters={f} set={set} idPrefix="side" />
      </aside>

      <div className="flex min-w-0 flex-col gap-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-[13.5px] text-ink-2" aria-live="polite">
            <b className="text-ink">
              {results.length} {results.length === 1 ? 'product' : 'products'}
            </b>{' '}
            {label}
          </p>
          <div className="flex flex-wrap items-center gap-2.5">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="h-[38px] lg:hidden">
                  <SlidersHorizontal aria-hidden="true" />
                  Filters{chips.length > 0 && ` · ${chips.length}`}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[92%] gap-0 p-0 sm:max-w-[380px]">
                <SheetHeader className="border-b border-line px-5 pt-5 pb-3 pr-14">
                  <SheetTitle className="text-h3">Filters</SheetTitle>
                  <SheetDescription className="text-xs text-ink-3">Changes apply as you go.</SheetDescription>
                </SheetHeader>
                <div className="flex-1 overflow-y-auto px-5">
                  <FilterSidebar pool={pool} filters={f} set={set} idPrefix="sheet" />
                </div>
                <SheetFooter className="flex-row gap-2 border-t border-line p-4">
                  <Button variant="outline" onClick={clearAll} disabled={chips.length === 0}>
                    Clear all
                  </Button>
                  <SheetClose asChild>
                    <Button className="flex-1">Show {results.length} {results.length === 1 ? 'product' : 'products'}</Button>
                  </SheetClose>
                </SheetFooter>
              </SheetContent>
            </Sheet>
            <SortSelect value={f.sort} onChange={(sort) => set({ sort: sort === 'pop' ? null : sort })} />
            <ViewToggle value={f.view} onChange={(view) => set({ view: view === 'grid' ? null : view })} />
          </div>
        </div>

        <ActiveFilters chips={chips} set={set} />

        {pool.length === 0 && emptyPool ? (
          emptyPool
        ) : results.length === 0 ? (
          <div className="flex flex-col items-center gap-2.5 rounded-2xl border-[1.5px] border-dashed border-line-2 px-5 py-[60px] text-center">
            <b className="text-h2">Nothing on this shelf</b>
            <span className="text-ink-2">Try a higher price or fewer shops.</span>
            <Button onClick={clearAll} className="mt-1">
              Clear filters
            </Button>
          </div>
        ) : f.view === 'list' ? (
          <ProductList items={visible} />
        ) : (
          <ProductGrid items={visible} lead={showPromo ? promo : undefined} className="gap-y-[26px] md:grid-cols-3 xl:grid-cols-4" />
        )}

        {results.length > 0 && (
          <div className="mt-[18px] flex flex-col items-center gap-2.5">
            <span className="text-xs text-ink-3">
              Showing {visible.length} of {results.length}
            </span>
            <div className="h-1.5 w-[220px] overflow-hidden rounded-[3px] bg-hover" aria-hidden="true">
              <motion.span
                className="block h-full origin-left rounded-[3px] bg-ink"
                initial={false}
                animate={{ scaleX: visible.length / results.length }}
                transition={{ duration: 0.6, ease }}
              />
            </div>
            {visible.length < results.length ? (
              <Button variant="outline" onClick={() => setMore({ key: resetKey, n: shown + PAGE })}>
                Load more products
              </Button>
            ) : (
              <span className="text-[13.5px] text-ink-3">That’s everything on this shelf.</span>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
