import { Bookmark, Trash2 } from 'lucide-react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { QtyStepper } from '@/components/shop/AddToCartButton'
import { ProductImage } from '@/components/shop/ProductImage'
import { Checkbox } from '@/components/ui/checkbox'
import type { ResolvedLine } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useCart, type CartLine as Line } from '@/store/cart'

const MAX_QTY = 20

/** One cart line: select, photo, name, unit or variant, Save for later / Remove, stepper, line total. */
export function CartLine({ item }: { item: ResolvedLine<Line> }) {
  const { line, product: p, lineTotal } = item
  const { toggleSelect, setQty, remove, saveForLater, add } = useCart.getState()
  const actionCls = 'inline-flex cursor-pointer items-center gap-[5px] rounded-sm text-xs font-semibold text-ink-2 hover:text-ink'

  return (
    <div className="grid grid-cols-[auto_auto_minmax(0,1fr)] items-center gap-3 px-4 py-4 sm:gap-x-4 sm:px-5 md:grid-cols-[auto_auto_minmax(0,1fr)_auto_auto]">
      <Checkbox checked={line.selected} onCheckedChange={() => toggleSelect(p.id, line.variant)} aria-label={`Select ${p.name}`} />
      <Link to={`/p/${p.slug}`} tabIndex={-1} aria-hidden="true" className={cn('rounded-xl transition-opacity', !line.selected && 'opacity-55')}>
        <ProductImage src={p.image} alt="" tone={p.tone} sizes="92px" zoom={false} className="size-[72px] rounded-xl sm:size-[92px]" />
      </Link>
      <div className="flex min-w-0 flex-col gap-[3px]">
        <Link to={`/p/${p.slug}`} className="font-semibold leading-snug hover:underline">
          {p.name}
        </Link>
        <span className="text-xs text-ink-3">
          {line.variant ?? p.unit}
          {p.fresh && <span className="ml-1.5 font-semibold text-green">· Pola Fresh</span>}
        </span>
        <div className="mt-2 flex flex-wrap gap-x-3.5 gap-y-1">
          <button
            type="button"
            className={actionCls}
            aria-label={`Save ${p.name} for later`}
            onClick={() => {
              saveForLater(p.id, line.variant)
              toast(`${p.name} saved for later`)
            }}
          >
            <Bookmark aria-hidden="true" className="size-3.5" />
            Save for later
          </button>
          <button
            type="button"
            className={actionCls}
            aria-label={`Remove ${p.name}`}
            onClick={() => {
              remove(p.id, line.variant)
              toast(`${p.name} removed`, { action: { label: 'Undo', onClick: () => add(p.id, line.qty, line.variant) } })
            }}
          >
            <Trash2 aria-hidden="true" className="size-3.5" />
            Remove
          </button>
        </div>
      </div>

      <div className="col-span-3 flex items-center justify-between gap-4 pl-[30px] md:col-span-2 md:pl-0">
        <QtyStepper
          tone="outline"
          qty={line.qty}
          label={p.name}
          onDec={() => setQty(p.id, Math.max(1, line.qty - 1), line.variant)}
          onInc={() => setQty(p.id, Math.min(MAX_QTY, line.qty + 1), line.variant)}
        />
        <div className="flex min-w-[100px] flex-col items-end">
          <span className={cn('price text-lg', !line.selected && 'text-ink-3')}>{formatRs(lineTotal)}</span>
          {line.qty > 1 && <span className="text-xs text-ink-3">{formatRs(p.price)} each</span>}
        </div>
      </div>
    </div>
  )
}
