import { ArrowRight, Landmark } from 'lucide-react'
import { toast } from 'sonner'

import { SELLER } from '@/data/catalog'
import { cn, formatRs } from '@/lib/utils'

const p = SELLER.payout
const rows = [
  { label: 'Sales', amount: p.sales },
  { label: `Pola fee (${Math.round(p.feeRate * 100)}%)`, amount: -p.fee },
  { label: 'Delivery share', amount: -p.deliveryShare },
  { label: 'Refunds', amount: -p.refunds },
]
/** Worked out from the rows, so the card always adds up (and matches SELLER.payout.net). */
const net = rows.reduce((n, r) => n + r.amount, 0)
if (import.meta.env.DEV && net !== p.net) console.warn(`Payout rows add up to ${net}, SELLER.payout.net is ${p.net}`)

const long = (short: string) => short.replace(/^Mon /, 'Monday ')

/** Ink card: next payout, bank, and the fee breakdown that adds up to it. */
export function PayoutCard({ className }: { className?: string }) {
  return (
    <section aria-labelledby="payout-h" className={cn('flex flex-col gap-2.5 rounded-2xl bg-ink p-[22px] text-night-text', className)}>
      <div className="flex items-center justify-between gap-3">
        <h2 id="payout-h" className="text-sm text-night-muted">
          Next payout · {long(p.date)}
        </h2>
        <Landmark aria-hidden="true" className="size-[18px] text-night-muted" />
      </div>
      <span className="price text-[40px] leading-none text-white">{formatRs(net)}</span>
      <span className="text-xs text-night-muted">To {p.bank}</span>
      <dl className="mt-2.5 flex flex-col gap-2 border-t border-dashed border-night-line pt-3.5 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="flex justify-between gap-3">
            <dt>{r.label}</dt>
            <dd className="tabular-nums">{r.amount < 0 ? `− ${formatRs(-r.amount)}` : formatRs(r.amount)}</dd>
          </div>
        ))}
        <div className="flex justify-between gap-3 border-t border-night-line pt-2 font-semibold text-white">
          <dt>You receive</dt>
          <dd className="tabular-nums">{formatRs(net)}</dd>
        </div>
      </dl>
      <button
        type="button"
        onClick={() => toast.success('Statement downloaded', { description: `Week to ${long(p.date)} · every order and fee, as a PDF.` })}
        className="mt-auto inline-flex h-[34px] cursor-pointer items-center justify-center gap-1.5 rounded-md bg-night-2 px-3 text-[13px] font-semibold text-white transition-colors hover:bg-night-line"
      >
        See statement
        <ArrowRight aria-hidden="true" className="size-4" />
      </button>
    </section>
  )
}
