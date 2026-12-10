import { Check, Minus, Plus } from 'lucide-react'
import { useState } from 'react'
import { toast } from 'sonner'

import { ProductImage } from '@/components/shop/ProductImage'
import { Button } from '@/components/ui/button'
import { LOW_STOCK } from '@/data/seller'
import { productById } from '@/lib/selectors'
import { cn } from '@/lib/utils'
import { useSeller } from '@/store/seller'

const STEP = 4

/** Low-stock items with a "how many to add" stepper each; Update stock writes the new counts to the seller store. */
export function LowStock({ id }: { id?: string }) {
  const stock = useSeller((s) => s.stock)
  const setStock = useSeller((s) => s.setStock)
  const [add, setAdd] = useState(() => LOW_STOCK.map((l) => l.restock))
  const [dirty, setDirty] = useState(true)

  const left = (i: number) => stock[LOW_STOCK[i].name] ?? LOW_STOCK[i].left
  const low = LOW_STOCK.filter((_, i) => left(i) <= 10).length
  const total = add.reduce((n, a) => n + a, 0)

  const change = (i: number, d: number) => {
    setAdd((a) => a.map((x, j) => (j === i ? Math.max(0, Math.min(200, x + d)) : x)))
    setDirty(true)
  }

  const update = () => {
    setStock(Object.fromEntries(LOW_STOCK.map((l, i) => [l.name, left(i) + add[i]])))
    toast.success('Stock updated', { description: `${total} units added across ${LOW_STOCK.length} products.` })
    setAdd(LOW_STOCK.map(() => 0))
    setDirty(false)
  }

  return (
    <section id={id} aria-labelledby="low-h" className="scroll-mt-20 rounded-2xl border border-line bg-surface px-5 py-[18px]">
      <div className="flex items-center justify-between gap-2">
        <h2 id="low-h" className="text-h3">
          Low stock
        </h2>
        <span className={cn('inline-flex h-6 items-center rounded-md px-2 text-xs font-semibold', low ? 'bg-amber-soft text-amber' : 'bg-green-soft text-green')}>
          {low ? `${low} ${low === 1 ? 'item' : 'items'}` : 'All stocked'}
        </span>
      </div>
      <ul className="mt-3.5 flex flex-col gap-2.5">
        {LOW_STOCK.map((l, i) => {
          const p = productById(l.productId)
          const n = left(i)
          return (
            <li key={l.name} className="flex items-center gap-2.5">
              <ProductImage src={p?.image} alt="" tone={p?.tone} sizes="40px" zoom={false} className="size-10 shrink-0 rounded-[9px]" />
              <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate text-sm font-semibold">{l.name}</span>
                <span className={cn('text-xs font-semibold', n > 10 ? 'text-green' : n <= 5 ? 'text-red' : 'text-amber')}>{n > 10 ? `${n} in stock` : `Only ${n} left`}</span>
              </span>
              <span role="group" aria-label={`Units to add to ${l.name}`} className="inline-flex h-8 shrink-0 items-center rounded-full border-[1.5px] border-line-2 bg-surface">
                <button type="button" aria-label={`${STEP} fewer`} disabled={add[i] === 0} onClick={() => change(i, -STEP)} className="grid h-8 w-7 cursor-pointer place-items-center rounded-full hover:bg-sunken disabled:cursor-not-allowed disabled:opacity-35">
                  <Minus aria-hidden="true" className="size-3.5" />
                </button>
                <span aria-live="polite" className="min-w-[30px] text-center text-xs font-bold tabular-nums">
                  +{add[i]}
                </span>
                <button type="button" aria-label={`${STEP} more`} onClick={() => change(i, STEP)} className="grid h-8 w-7 cursor-pointer place-items-center rounded-full hover:bg-sunken">
                  <Plus aria-hidden="true" className="size-3.5" />
                </button>
              </span>
            </li>
          )
        })}
      </ul>
      <Button size="sm" className="mt-3.5 w-full" disabled={!dirty || total === 0} onClick={update}>
        {!dirty ? (
          <>
            <Check aria-hidden="true" className="text-green" />
            Stock updated
          </>
        ) : (
          `Update stock · +${total} units`
        )}
      </Button>
    </section>
  )
}
