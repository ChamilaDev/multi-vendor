import { Check, Lock, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useId, useState, type FormEvent } from 'react'
import { Link } from 'react-router-dom'

import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { COUPONS, DEMO_ORDER } from '@/data/catalog'
import { ease } from '@/lib/motion'
import type { CartTotals } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useCart } from '@/store/cart'

type Msg = { ok: boolean; text: string } | null

const row = { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, exit: { opacity: 0, height: 0 }, transition: { duration: 0.25, ease } }

/** Paper receipt: mono order number, items, delivery, coupon, total, Pay Later, coupon code, Checkout, zig-zag edge. */
export function ReceiptSummary({ totals, className }: { totals: CartTotals; className?: string }) {
  const coupon = useCart((s) => s.coupon)
  const applyCoupon = useCart((s) => s.applyCoupon)
  const removeCoupon = useCart((s) => s.removeCoupon)
  const [code, setCode] = useState('')
  const [msg, setMsg] = useState<Msg>(null)
  const msgId = useId()
  const empty = totals.items === 0

  const apply = (e: FormEvent) => {
    e.preventDefault()
    const c = code.trim().toUpperCase()
    if (!c) return setMsg({ ok: false, text: 'Type a code first. Try POLA300.' })
    if (applyCoupon(c)) {
      setMsg({ ok: true, text: `${c} applied. You saved ${formatRs(COUPONS[c].amount)}.` })
      setCode('')
    } else {
      setMsg({ ok: false, text: 'That code didn’t work. Try POLA300.' })
    }
  }

  return (
    <div className={cn('flex flex-col', className)}>
      <div className="rounded-t-2xl border border-b-0 border-line bg-surface px-[22px] pt-[22px] pb-[18px]">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-h2">Order summary</h2>
          <span className="font-mono text-xs text-ink-3">No. {DEMO_ORDER.number}</span>
        </div>

        <dl className="mt-4 flex flex-col text-sm">
          <div className="flex justify-between gap-3 py-[5px]">
            <dt className="text-ink-2">Items ({totals.items})</dt>
            <dd className="tabular-nums">{formatRs(totals.subtotal)}</dd>
          </div>
          <div className="flex justify-between gap-3 py-[5px]">
            <dt className="text-ink-2">Delivery · one box</dt>
            <dd className={cn('tabular-nums', totals.delivery === 0 && !empty && 'font-semibold text-green')}>{empty ? '—' : totals.delivery ? formatRs(totals.delivery) : 'Free'}</dd>
          </div>
          <AnimatePresence initial={false}>
            {coupon && totals.discount > 0 && (
              <motion.div key="coupon" {...row} className="overflow-hidden">
                <div className="flex items-center justify-between gap-3 py-[5px] text-green">
                  <dt className="inline-flex items-center gap-1.5">
                    Coupon {coupon}
                    <button type="button" onClick={() => (removeCoupon(), setMsg(null))} aria-label={`Remove coupon ${coupon}`} className="grid size-5 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink">
                      <X aria-hidden="true" className="size-3" />
                    </button>
                  </dt>
                  <dd className="tabular-nums">− {formatRs(totals.discount)}</dd>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </dl>

        <hr className="my-4 border-0 border-t-[1.5px] border-dashed border-line-2" />

        <div className="flex items-baseline justify-between gap-3">
          <b>Total</b>
          <motion.span key={totals.total} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="price text-[32px] leading-none" aria-live="polite">
            {formatRs(totals.total)}
          </motion.span>
        </div>
        {!empty && <p className="mt-1 text-xs text-ink-3">Or 3 × {formatRs(Math.ceil(totals.total / 3))} with Pola Pay Later</p>}

        <form onSubmit={apply} className="mt-4 flex gap-2" noValidate>
          <Input
            value={code}
            onChange={(e) => (setCode(e.target.value), msg && !msg.ok && setMsg(null))}
            placeholder="Coupon code"
            aria-label="Coupon code"
            aria-describedby={msg ? msgId : undefined}
            aria-invalid={msg ? !msg.ok : undefined}
            autoComplete="off"
            className="h-[42px] uppercase placeholder:normal-case"
          />
          <Button type="submit" variant="outline" className="h-[42px]">
            Apply
          </Button>
        </form>
        <p id={msgId} role="status" className={cn('mt-1.5 min-h-0 text-xs font-semibold', msg?.ok ? 'text-green' : 'text-red')}>
          {msg && (
            <span className="inline-flex items-center gap-1">
              {msg.ok && <Check aria-hidden="true" className="size-3.5" />}
              {msg.text}
            </span>
          )}
        </p>

        {empty ? (
          <Button size="lg" disabled className="mt-4 w-full">
            Select items to check out
          </Button>
        ) : (
          <Link to="/checkout" className={cn(buttonVariants({ variant: 'ink', size: 'lg' }), 'mt-4 w-full')}>
            Checkout · {formatRs(totals.total)}
          </Link>
        )}
        <p className="mt-3 flex items-center justify-center gap-2 text-xs text-ink-3">
          <Lock aria-hidden="true" className="size-3.5" />
          Secure payment · Cash on delivery available
        </p>
      </div>
      <div aria-hidden="true" className="receipt-edge drop-shadow-[0_1px_0_var(--line)]" />
    </div>
  )
}
