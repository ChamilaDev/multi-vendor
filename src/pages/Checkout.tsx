import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Bike, CreditCard, Gift, Landmark, Package, Plus, ShoppingBag, Wallet } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { RadioGroup as RadioGroupPrimitive } from 'radix-ui'
import { useEffect, useId, useMemo, useRef, useState, type ComponentProps, type ReactNode } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'
import { z } from 'zod'

import { useCheckoutStep } from '@/components/layout/checkout-step'
import { ProductImage } from '@/components/shop/ProductImage'
import { VendorDot } from '@/components/shop/VendorBadge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { DELIVERY, SHOPPER } from '@/data/catalog'
import { ease, rise } from '@/lib/motion'
import { EXPRESS_DAY, splitShipments } from '@/lib/orders'
import { cartGroups, cartTotals, productById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useCart, type CartLine } from '@/store/cart'
import { newOrderNumber, useOrders, type Order, type PayMethod } from '@/store/orders'
import { OrderSuccess } from '@/pages/OrderSuccess'

/* ── Choices ─────────────────────────────────────────────────── */

const SLOTS = [
  { id: 'today-5', day: 'Today', time: DELIVERY.freshSlot, note: 'Fastest', full: false },
  { id: 'today-7', day: 'Today', time: '7–9 pm', note: '', full: false },
  { id: 'tom-8', day: 'Tomorrow', time: '8–10 am', note: '', full: false },
  { id: 'tom-12', day: 'Tomorrow', time: '12–2 pm', note: 'Full', full: true },
]

const PAYMENTS: { id: PayMethod; name: string; desc: string; tag: string; icon: typeof CreditCard }[] = [
  { id: 'card', name: 'Credit or debit card', desc: 'Visa, Mastercard, Amex', tag: 'Instant', icon: CreditCard },
  { id: 'cod', name: 'Cash on delivery', desc: 'Pay the rider in cash or by card', tag: 'No fee', icon: Wallet },
  { id: 'later', name: 'Pola Pay Later', desc: '3 payments, no interest', tag: '0%', icon: Package },
  { id: 'bank', name: 'Bank transfer', desc: 'We confirm within 2 hours', tag: 'Slower', icon: Landmark },
]

/* ── Card form (react-hook-form + zod) ───────────────────────── */

const digits = (v: string) => v.replace(/\D/g, '')

function luhn(num: string) {
  let sum = 0
  for (let i = 0; i < num.length; i++) {
    let d = Number(num[num.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return sum % 10 === 0
}

function notExpired(v: string) {
  const [mm, yy] = v.split('/').map((s) => Number(s.trim()))
  const now = new Date()
  const end = new Date(2000 + yy, mm, 1) // first day of the month after expiry
  return end > now
}

const cardSchema = z.object({
  number: z
    .string()
    .refine((v) => /^\d{13,19}$/.test(digits(v)), 'Enter the long number on the front of your card.')
    .refine((v) => luhn(digits(v)), 'That card number doesn’t look right. Check the digits.'),
  expiry: z
    .string()
    .regex(/^(0[1-9]|1[0-2]) ?\/ ?\d{2}$/, 'Use MM / YY, for example 08 / 28.')
    .refine(notExpired, 'This card has expired.'),
  cvc: z.string().regex(/^\d{3,4}$/, '3 or 4 digits on the back.'),
})
type CardForm = z.infer<typeof cardSchema>

const formatCard = (v: string) => digits(v).slice(0, 19).replace(/(\d{4})(?=\d)/g, '$1 ')
const formatExpiry = (v: string) => {
  const d = digits(v).slice(0, 4)
  return d.length > 2 ? `${d.slice(0, 2)} / ${d.slice(2)}` : d
}

function Field({ id, label, error, className, ...props }: ComponentProps<typeof Input> & { id: string; label: string; error?: string }) {
  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <Label htmlFor={id}>{label}</Label>
      <Input id={id} aria-invalid={!!error || undefined} aria-describedby={error ? `${id}-err` : undefined} {...props} />
      {error && (
        <span id={`${id}-err`} className="text-xs font-semibold text-red">
          {error}
        </span>
      )}
    </div>
  )
}

/* ── Building blocks ─────────────────────────────────────────── */

function Step({ n, title, action, children, delay = 0 }: { n: number; title: string; action?: ReactNode; children: ReactNode; delay?: number }) {
  const id = useId()
  return (
    <motion.section variants={rise} initial="hidden" animate="show" custom={delay} aria-labelledby={id} className="rounded-2xl border border-line bg-surface px-5 py-[22px] sm:px-6">
      <div className="flex items-center justify-between gap-3">
        <h2 id={id} className="flex items-center gap-3 text-h2">
          <span className="price grid size-8 shrink-0 place-items-center rounded-full bg-ink text-[15px] text-white">{n}</span>
          {title}
        </h2>
        {action}
      </div>
      <div className="mt-4">{children}</div>
    </motion.section>
  )
}

/** A radio rendered as a card (Radix radio: arrow keys move, disabled items are skipped). */
function ChoiceCard({ value, disabled, className, children, dot = true }: { value: string; disabled?: boolean; className?: string; children: ReactNode; dot?: boolean }) {
  return (
    <RadioGroupPrimitive.Item
      value={value}
      disabled={disabled}
      className={cn(
        'group/choice flex cursor-pointer items-center gap-3 rounded-[14px] border-[1.5px] border-line-2 bg-surface p-4 text-left transition-colors duration-200 hover:border-ink-3 data-[state=checked]:border-ink data-[state=checked]:bg-paper disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-line-2',
        className,
      )}
    >
      {dot && (
        <span aria-hidden="true" className="grid size-[18px] shrink-0 place-items-center rounded-full border-[1.5px] border-line-2 group-data-[state=checked]/choice:border-ink">
          <span className="size-[9px] scale-0 rounded-full bg-ink transition-transform duration-200 group-data-[state=checked]/choice:scale-100" />
        </span>
      )}
      {children}
    </RadioGroupPrimitive.Item>
  )
}

const expand = { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, exit: { opacity: 0, height: 0 }, transition: { duration: 0.32, ease } }

function monthsAhead(n: number) {
  const d = new Date()
  d.setMonth(d.getMonth() + n)
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

/* ── Empty ───────────────────────────────────────────────────── */

function NothingToCheckOut({ hasLines }: { hasLines: boolean }) {
  return (
    <motion.div variants={rise} initial="hidden" animate="show" className="wrap flex flex-col items-center gap-3 py-24 text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-full bg-sunken">
        <ShoppingBag aria-hidden="true" className="size-6 text-ink-2" />
      </span>
      <h1 className="text-h1">{hasLines ? 'Nothing is ticked in your cart' : 'Your cart is empty'}</h1>
      <p className="max-w-[440px] text-ink-2">
        {hasLines ? 'Tick the items you want to buy now and come back here. The rest can wait in your cart.' : 'There’s nothing to check out yet. The market is open, so have a wander and fill a bag.'}
      </p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        {hasLines ? (
          <Link to="/cart" className={buttonVariants({ variant: 'ink', size: 'lg' })}>
            Back to cart
          </Link>
        ) : (
          <Link to="/" className={buttonVariants({ variant: 'ink', size: 'lg' })}>
            Start shopping
          </Link>
        )}
        <Link to="/orders" className={buttonVariants({ variant: 'outline', size: 'lg' })}>
          Track an order
        </Link>
      </div>
    </motion.div>
  )
}

/* ── Page ────────────────────────────────────────────────────── */

export default function Checkout() {
  const setStep = useCheckoutStep()
  const [params] = useSearchParams()
  const cartLines = useCart((s) => s.lines)
  const cartCoupon = useCart((s) => s.coupon)
  const clearSelected = useCart((s) => s.clearSelected)
  const placeOrder = useOrders((s) => s.placeOrder)

  // "Buy now" from a product page checks out that one item and leaves the cart alone.
  const buy = params.get('buy')
  const buyLine = useMemo<CartLine | null>(() => {
    if (!buy || !productById(buy)) return null
    const qty = Math.min(20, Math.max(1, Number(params.get('qty')) || 1))
    return { productId: buy, qty, variant: params.get('variant') ?? undefined, selected: true }
  }, [buy, params])
  const lines = useMemo(() => (buyLine ? [buyLine] : cartLines.filter((l) => l.selected)), [buyLine, cartLines])
  const coupon = buyLine ? null : cartCoupon

  const [address, setAddress] = useState(SHOPPER.addresses[0].id)
  const [slot, setSlot] = useState(SLOTS[0].id)
  const [speed, setSpeed] = useState<'standard' | 'express'>('standard')
  const [pay, setPay] = useState<PayMethod>('card')
  const [gift, setGift] = useState(false)
  const [note, setNote] = useState('')
  const [phase, setPhase] = useState<'form' | 'busy'>('form')
  const [placed, setPlaced] = useState<Order | null>(null)
  const timer = useRef<number | undefined>(undefined)

  const form = useForm<CardForm>({ resolver: zodResolver(cardSchema), mode: 'onTouched', defaultValues: { number: '', expiry: '', cvc: '' } })
  const { errors } = form.formState

  useEffect(() => {
    setStep(2)
    return () => {
      setStep(2)
      window.clearTimeout(timer.current)
    }
  }, [setStep])

  const groups = useMemo(() => cartGroups(lines), [lines])
  const { fresh, box, freshGroups, boxGroups } = useMemo(() => splitShipments(lines), [lines])
  const t = cartTotals(lines, coupon)
  const express = box.length > 0 && speed === 'express' ? DELIVERY.expressFee : 0
  const delivery = t.delivery + express
  const total = t.subtotal + delivery - t.discount
  const third = Math.ceil(total / 3)
  const payNow = pay === 'later' ? total - 2 * third : total
  const payWhen = pay === 'later' ? 'today' : pay === 'cod' ? 'on delivery' : 'now'
  const freshItems = fresh.reduce((n, l) => n + l.qty, 0)

  if (placed) return <OrderSuccess order={placed} />
  if (lines.length === 0) return <NothingToCheckOut hasLines={cartLines.length > 0} />

  const place = async () => {
    if (phase !== 'form') return
    if (pay === 'card') {
      const ok = await form.trigger()
      if (!ok) {
        toast.error('Check your card details', { description: 'One of the card fields needs a fix.' })
        form.setFocus((Object.keys(form.formState.errors)[0] as keyof CardForm) ?? 'number')
        return
      }
    }
    setPhase('busy')
    const s = SLOTS.find((x) => x.id === slot) ?? SLOTS[0]
    const order: Order = {
      number: newOrderNumber(),
      placedAt: new Date().toISOString(),
      status: 'active',
      stage: 'packing',
      lines: lines.map(({ productId, qty, variant }) => ({ productId, qty, variant })),
      subtotal: t.subtotal,
      delivery,
      discount: t.discount,
      total,
      paidBy: pay,
      addressId: address,
      freshSlot: fresh.length ? `${s.day} · ${s.time}` : undefined,
      boxSpeed: speed,
      giftNote: gift ? note.trim() || 'Gift' : undefined,
      returns: [],
    }
    timer.current = window.setTimeout(() => {
      placeOrder(order)
      if (!buyLine) clearSelected()
      toast.dismiss()
      setPlaced(order)
      setStep(3)
      window.scrollTo({ top: 0 })
    }, 1300)
  }

  const busy = phase === 'busy'

  return (
    <div className="wrap grid grid-cols-1 items-start gap-8 pt-8 pb-20 lg:grid-cols-[minmax(0,1fr)_400px]">
      <div className="flex min-w-0 flex-col gap-[18px]">
        <Link to="/cart" className="inline-flex w-fit items-center gap-1.5 rounded-sm text-sm font-semibold text-ink-2 hover:text-ink">
          <ArrowLeft aria-hidden="true" className="size-4" />
          Back to cart
        </Link>
        <h1 className="sr-only">Checkout</h1>

        {/* 1 · Address */}
        <Step
          n={1}
          title="Delivery address"
          action={
            <Button variant="ghost" size="sm" onClick={() => toast('New address', { description: 'Adding addresses opens with accounts. Use Home or Office for now.' })}>
              <Plus aria-hidden="true" />
              New address
            </Button>
          }
        >
          <RadioGroupPrimitive.Root value={address} onValueChange={setAddress} aria-label="Delivery address" className="grid gap-3 md:grid-cols-2">
            {SHOPPER.addresses.map((a) => (
              <ChoiceCard key={a.id} value={a.id} className="items-start">
                <span className="flex min-w-0 flex-col gap-1">
                  <b>{a.label}</b>
                  <span className="text-sm">
                    {SHOPPER.name} · {a.phone}
                  </span>
                  <span className="text-sm text-ink-2">{a.line}</span>
                </span>
              </ChoiceCard>
            ))}
          </RadioGroupPrimitive.Root>
        </Step>

        {/* 2 · Delivery time */}
        <Step n={2} title="Delivery time" delay={0.06}>
          <div className="flex flex-col gap-2.5">
            {fresh.length > 0 && (
              <>
                <p className="inline-flex items-center gap-2 text-sm font-bold text-green">
                  <Bike aria-hidden="true" className="size-4" />
                  Pola Fresh · {freshGroups.map((g) => g.vendor.name).join(', ')} ({freshItems} {freshItems === 1 ? 'item' : 'items'})
                </p>
                <RadioGroupPrimitive.Root value={slot} onValueChange={setSlot} aria-label="Pola Fresh delivery slot" className="flex flex-wrap gap-2">
                  {SLOTS.map((s) => (
                    <ChoiceCard key={s.id} value={s.id} disabled={s.full} dot={false} className="min-w-[132px] flex-col items-start gap-0 rounded-xl px-3.5 py-2.5 max-sm:flex-1">
                      <b className="text-sm">{s.day}</b>
                      <span className="text-xs text-ink-2">{s.time}</span>
                      <span className={cn('min-h-4 text-xs font-semibold', s.full ? 'text-ink-4' : 'text-green')}>
                        {s.note}
                        {s.full && <span className="sr-only">, no slots left</span>}
                      </span>
                    </ChoiceCard>
                  ))}
                </RadioGroupPrimitive.Root>
              </>
            )}
            {fresh.length > 0 && box.length > 0 && <hr className="my-2 border-0 border-t-[1.5px] border-dashed border-line-2" />}
            {box.length > 0 && (
              <>
                <p className="inline-flex items-center gap-2 text-sm font-bold">
                  <Package aria-hidden="true" className="size-4" />
                  {fresh.length > 0 ? 'Everything else' : 'Your order'} · {boxGroups.length} {boxGroups.length === 1 ? 'shop' : 'shops'}, one box
                </p>
                <RadioGroupPrimitive.Root value={speed} onValueChange={(v) => setSpeed(v as 'standard' | 'express')} aria-label="Box delivery speed" className="flex flex-wrap gap-2">
                  {(
                    [
                      { id: 'standard', name: 'Standard', when: DELIVERY.boxDay, price: 0 },
                      { id: 'express', name: 'Express', when: EXPRESS_DAY, price: DELIVERY.expressFee },
                    ] as const
                  ).map((s) => (
                    <ChoiceCard key={s.id} value={s.id} className="min-w-[min(240px,100%)] flex-1 rounded-xl px-3.5 py-3">
                      <span className="flex flex-1 flex-col">
                        <b className="text-sm">{s.name}</b>
                        <span className="text-xs text-ink-2">{s.when}</span>
                      </span>
                      <b className={cn('text-sm', !s.price && 'text-green')}>{s.price ? `+ ${formatRs(s.price)}` : 'Free'}</b>
                    </ChoiceCard>
                  ))}
                </RadioGroupPrimitive.Root>
              </>
            )}
          </div>
        </Step>

        {/* 3 · Payment */}
        <Step n={3} title="Payment" delay={0.12}>
          <RadioGroupPrimitive.Root value={pay} onValueChange={(v) => setPay(v as PayMethod)} aria-label="Payment method" className="flex flex-col gap-2.5">
            {PAYMENTS.map((p) => {
              const on = pay === p.id
              return (
                <div key={p.id} className={cn('overflow-hidden rounded-[14px] border-[1.5px] transition-colors duration-200', on ? 'border-ink bg-paper' : 'border-line-2 bg-surface')}>
                  <ChoiceCard value={p.id} className="w-full gap-3.5 rounded-none border-0 bg-transparent px-4 py-3.5 data-[state=checked]:bg-transparent">
                    <p.icon aria-hidden="true" className="size-5 shrink-0 text-ink-2" />
                    <span className="flex flex-1 flex-col">
                      <b className="text-sm">{p.name}</b>
                      <span className="text-xs text-ink-2">{p.desc}</span>
                    </span>
                    <span className="inline-flex h-6 items-center rounded-md bg-sunken px-2 text-xs font-semibold text-ink-2">{p.tag}</span>
                  </ChoiceCard>
                  <AnimatePresence initial={false}>
                    {on && p.id === 'card' && (
                      <motion.div key="card" {...expand} className="overflow-hidden">
                        <form noValidate onSubmit={(e) => (e.preventDefault(), place())} className="grid gap-2.5 px-4 pb-4 sm:grid-cols-[2fr_1fr_1fr] sm:pl-12" aria-label="Card details">
                          {(() => {
                            const num = form.register('number')
                            const exp = form.register('expiry')
                            return (
                              <>
                                <Field
                                  id="cc-number"
                                  label="Card number"
                                  inputMode="numeric"
                                  autoComplete="cc-number"
                                  placeholder="1234 5678 9012 3456"
                                  error={errors.number?.message}
                                  {...num}
                                  onChange={(e) => {
                                    e.target.value = formatCard(e.target.value)
                                    return num.onChange(e)
                                  }}
                                />
                                <Field
                                  id="cc-exp"
                                  label="Expiry"
                                  inputMode="numeric"
                                  autoComplete="cc-exp"
                                  placeholder="MM / YY"
                                  error={errors.expiry?.message}
                                  {...exp}
                                  onChange={(e) => {
                                    e.target.value = formatExpiry(e.target.value)
                                    return exp.onChange(e)
                                  }}
                                />
                                <Field id="cc-csc" label="CVC" inputMode="numeric" autoComplete="cc-csc" placeholder="123" maxLength={4} error={errors.cvc?.message} {...form.register('cvc')} />
                              </>
                            )
                          })()}
                          <p className="text-xs text-ink-3 sm:col-span-3">Demo: try 4242 4242 4242 4242, any future date and any 3 digits. Nothing is charged.</p>
                          <button type="submit" hidden tabIndex={-1} />
                        </form>
                      </motion.div>
                    )}
                    {on && p.id === 'later' && (
                      <motion.div key="later" {...expand} className="overflow-hidden">
                        <ol aria-label="Pay Later plan" className="flex gap-2 px-4 pb-4 sm:pl-12">
                          {[
                            { when: 'Today', amt: total - 2 * third },
                            { when: monthsAhead(1), amt: third },
                            { when: monthsAhead(2), amt: third },
                          ].map((x, i) => (
                            <motion.li
                              key={x.when}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              transition={{ delay: 0.08 * i + 0.1, duration: 0.3, ease }}
                              className="flex flex-1 flex-col rounded-[10px] border border-line bg-surface px-3 py-2.5"
                            >
                              <span className="text-xs text-ink-3">{x.when}</span>
                              <b className="price text-[17px]">{formatRs(x.amt)}</b>
                            </motion.li>
                          ))}
                        </ol>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              )
            })}
          </RadioGroupPrimitive.Root>
        </Step>
      </div>

      {/* Summary */}
      <motion.aside variants={rise} initial="hidden" animate="show" custom={0.08} aria-labelledby="summary-h" className="rounded-2xl border border-line bg-surface p-[22px] lg:sticky lg:top-6">
        <div className="flex items-center justify-between gap-3">
          <h2 id="summary-h" className="text-h2">
            Your order
          </h2>
          {!buyLine && (
            <Link to="/cart" className="rounded-sm text-sm text-ink-2 underline underline-offset-2 hover:text-ink">
              Edit
            </Link>
          )}
        </div>

        <div className="mt-4 flex flex-col gap-4">
          {groups.map((g) => (
            <section key={g.vendor.id} aria-label={g.vendor.name} className="flex flex-col gap-3">
              <div className="flex items-center justify-between gap-2 text-xs">
                <span className="inline-flex min-w-0 items-center gap-1.5 font-semibold text-ink-2">
                  <VendorDot vendor={g.vendor} />
                  <span className="truncate">{g.vendor.name}</span>
                </span>
                <span className={cn('shrink-0 font-semibold', g.fresh ? 'text-green' : 'text-ink-3')}>{g.fresh ? 'Pola Fresh' : 'In the box'}</span>
              </div>
              <ul className="flex flex-col gap-3">
                {g.lines.map(({ line, product: p, lineTotal }) => (
                  <li key={`${p.id}|${line.variant ?? ''}`} className="flex items-center gap-3">
                    <span className="relative shrink-0">
                      <ProductImage src={p.image} alt="" tone={p.tone} sizes="48px" zoom={false} className="size-12 rounded-[10px]" />
                      <span className="absolute -top-1.5 -right-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-ink px-1 text-[11px] font-bold text-white" aria-hidden="true">
                        {line.qty}
                      </span>
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col">
                      <span className="truncate text-sm font-semibold">{p.name}</span>
                      <span className="text-xs text-ink-3">
                        {line.variant ?? p.unit} · <span className="sr-only">quantity </span>
                        {line.qty > 1 ? `${line.qty} × ${formatRs(p.price)}` : `qty ${line.qty}`}
                      </span>
                    </span>
                    <span className="text-sm font-semibold tabular-nums">{formatRs(lineTotal)}</span>
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>

        <hr className="mt-[18px] mb-3.5 border-0 border-t-[1.5px] border-dashed border-line-2" />
        <dl className="flex flex-col gap-[9px] text-sm">
          <div className="flex justify-between">
            <dt className="text-ink-2">Items ({t.items})</dt>
            <dd className="tabular-nums">{formatRs(t.subtotal)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-ink-2">Delivery{express ? ' · Express' : ''}</dt>
            <dd className={cn('tabular-nums', !delivery && 'font-semibold text-green')}>{delivery ? formatRs(delivery) : 'Free'}</dd>
          </div>
          {t.discount > 0 && (
            <div className="flex justify-between text-green">
              <dt>Coupon {coupon}</dt>
              <dd className="tabular-nums">− {formatRs(t.discount)}</dd>
            </div>
          )}
          {pay === 'cod' && (
            <div className="flex justify-between">
              <dt className="text-ink-2">Cash handling</dt>
              <dd className="tabular-nums">Rs 0</dd>
            </div>
          )}
        </dl>
        <hr className="my-3.5 border-0 border-t-[1.5px] border-dashed border-line-2" />
        <div className="flex items-baseline justify-between gap-3">
          <b>To pay {payWhen}</b>
          <motion.span key={payNow} initial={{ opacity: 0.4, y: -4 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.3, ease }} className="price text-[30px] leading-none">
            {formatRs(payNow)}
          </motion.span>
        </div>
        {pay === 'later' && <p className="mt-1 text-right text-xs text-ink-3">then 2 × {formatRs(third)}, order total {formatRs(total)}</p>}

        <div className="mt-3.5 flex items-start gap-2">
          <Checkbox id="gift" checked={gift} onCheckedChange={(v) => setGift(v === true)} className="mt-px" />
          <Label htmlFor="gift" className="text-xs leading-normal font-normal text-ink-2">
            <Gift aria-hidden="true" className="mr-1 inline size-3.5 align-[-2px]" />
            Send as a gift: hide prices on the packing slip and add a note
          </Label>
        </div>
        <AnimatePresence initial={false}>
          {gift && (
            <motion.div key="note" {...expand} className="overflow-hidden">
              <Label htmlFor="gift-note" className="sr-only">
                Gift note
              </Label>
              <Textarea id="gift-note" value={note} onChange={(e) => setNote(e.target.value)} maxLength={200} placeholder="Happy birthday, Amma! Love, Ruwani" className="mt-2.5 min-h-[72px]" />
              <span className="mt-1 block text-right text-xs text-ink-3">{200 - note.length} characters left</span>
            </motion.div>
          )}
        </AnimatePresence>

        <Button variant="red" size="lg" className="mt-[18px] w-full" onClick={place} disabled={busy} aria-live="polite">
          {busy ? (
            <>
              <span aria-hidden="true" className="size-[18px] animate-spin rounded-full border-[2.5px] border-white/40 border-t-white" />
              Placing order…
            </>
          ) : (
            `Place order · ${formatRs(payNow)}`
          )}
        </Button>
        <p className="mt-2.5 text-center text-xs text-ink-3">By placing your order you agree to Pola’s terms. Each shop sells to you directly.</p>
      </motion.aside>
    </div>
  )
}
