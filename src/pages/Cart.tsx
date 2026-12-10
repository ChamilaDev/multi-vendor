import { ArrowLeft, ShoppingBag, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useMemo } from 'react'
import { Link } from 'react-router-dom'

import { FreeDeliveryBar } from '@/components/cart/FreeDeliveryBar'
import { ReceiptSummary } from '@/components/cart/ReceiptSummary'
import { ShopGroup } from '@/components/cart/ShopGroup'
import { ProductImage } from '@/components/shop/ProductImage'
import { Button, buttonVariants } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import { Kicker } from '@/components/ui/kicker'
import { DELIVERY, type Product } from '@/data/catalog'
import { ease, rise } from '@/lib/motion'
import { cartGroups, cartTotals, productById } from '@/lib/selectors'
import { formatRs } from '@/lib/utils'
import { useCart } from '@/store/cart'

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

const card = {
  initial: { opacity: 0, y: 12 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, scale: 0.97, transition: { duration: 0.2 } },
  transition: { duration: 0.35, ease },
}

function SavedForLater({ items }: { items: Product[] }) {
  const moveToCart = useCart((s) => s.moveToCart)
  const removeSaved = useCart((s) => s.removeSaved)
  return (
    <section aria-labelledby="saved-h" className="mt-2.5 flex flex-col gap-3">
      <h2 id="saved-h" className="text-h2">
        Saved for later
      </h2>
      <motion.ul layout className="flex flex-wrap gap-3">
        <AnimatePresence initial={false} mode="popLayout">
          {items.map((p) => (
            <motion.li key={p.id} layout {...card} className="flex max-w-full items-center gap-3 rounded-2xl border border-line bg-surface py-2.5 pr-3 pl-2.5">
              <Link to={`/p/${p.slug}`} tabIndex={-1} aria-hidden="true">
                <ProductImage src={p.image} alt="" tone={p.tone} sizes="56px" zoom={false} className="size-14 rounded-[10px]" />
              </Link>
              <div className="flex min-w-0 flex-col">
                <Link to={`/p/${p.slug}`} className="truncate text-sm font-semibold hover:underline">
                  {p.name}
                </Link>
                <span className="price text-[15px]">{formatRs(p.price)}</span>
              </div>
              <Button variant="outline" size="sm" onClick={() => moveToCart(p.id)} aria-label={`Move ${p.name} to cart`}>
                Move to cart
              </Button>
              <button
                type="button"
                onClick={() => removeSaved(p.id)}
                aria-label={`Remove ${p.name} from saved`}
                className="grid size-7 shrink-0 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink"
              >
                <X aria-hidden="true" className="size-4" />
              </button>
            </motion.li>
          ))}
        </AnimatePresence>
      </motion.ul>
    </section>
  )
}

function EmptyCart() {
  const reset = useCart((s) => s.reset)
  return (
    <div className="flex flex-col items-center gap-2.5 rounded-2xl border border-line bg-surface px-6 py-[60px] text-center">
      <span className="mb-1 grid size-14 place-items-center rounded-full bg-sunken">
        <ShoppingBag aria-hidden="true" className="size-6 text-ink-2" />
      </span>
      <h2 className="text-h2">Your cart is empty</h2>
      <p className="text-ink-2">The market is open. Have a wander.</p>
      <div className="mt-2 flex flex-wrap justify-center gap-2">
        <Link to="/" className={buttonVariants({ variant: 'ink' })}>
          Start shopping
        </Link>
        <Button variant="ghost" onClick={reset}>
          Bring back the demo cart
        </Button>
      </div>
    </div>
  )
}

export default function Cart() {
  const lines = useCart((s) => s.lines)
  const savedIds = useCart((s) => s.saved)
  const coupon = useCart((s) => s.coupon)
  const setSelected = useCart((s) => s.setSelected)

  const groups = useMemo(() => cartGroups(lines), [lines])
  const totals = useMemo(() => cartTotals(lines, coupon), [lines, coupon])
  const saved = useMemo(() => savedIds.map(productById).filter((p): p is Product => !!p), [savedIds])

  const count = lines.reduce((n, l) => n + l.qty, 0)
  const selectedLines = lines.filter((l) => l.selected).length
  const all = selectedLines === lines.length ? true : selectedLines === 0 ? false : 'indeterminate'
  const freshSelected = lines.some((l) => l.selected && productById(l.productId)?.fresh)
  const boxSelected = lines.some((l) => l.selected && !productById(l.productId)?.fresh)
  const empty = lines.length === 0

  return (
    <div className="wrap pt-7 pb-20">
      <motion.div variants={rise} initial="hidden" animate="show" className="flex flex-wrap items-end justify-between gap-3">
        <div className="flex flex-col gap-1.5">
          <Kicker>
            {plural(count, 'item')} · {plural(groups.length, 'shop')}
          </Kicker>
          <h1 className="text-d2">Your cart</h1>
        </div>
        <Link to="/" className={buttonVariants({ variant: 'ghost' })}>
          <ArrowLeft aria-hidden="true" className="size-4" />
          Continue shopping
        </Link>
      </motion.div>

      <div className="mt-[22px] grid grid-cols-1 items-start gap-7 lg:grid-cols-[minmax(0,1fr)_380px]">
        <motion.div variants={rise} initial="hidden" animate="show" custom={0.08} className="flex min-w-0 flex-col gap-4">
          {!empty && (
            <>
              <FreeDeliveryBar subtotal={totals.subtotal} />
              <div className="flex items-center gap-2.5 px-1 text-sm">
                <Checkbox id="select-all" checked={all} onCheckedChange={() => setSelected(all !== true)} />
                <label htmlFor="select-all" className="cursor-pointer font-bold">
                  Select all
                </label>
                <span className="text-ink-3">· {totals.items} selected</span>
              </div>
            </>
          )}

          <motion.div layout className="flex flex-col gap-4">
            <AnimatePresence initial={false} mode="popLayout">
              {groups.map((g) => (
                <motion.div key={g.vendor.id} layout {...card}>
                  <ShopGroup group={g} />
                </motion.div>
              ))}
              {empty && (
                <motion.div key="empty" layout {...card}>
                  <EmptyCart />
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {saved.length > 0 && <SavedForLater items={saved} />}
        </motion.div>

        <motion.aside
          aria-label="Order summary"
          variants={rise}
          initial="hidden"
          animate="show"
          custom={0.16}
          className="flex flex-col gap-4 lg:sticky lg:top-6"
        >
          <ReceiptSummary totals={totals} />
          <div className="flex flex-col gap-2.5 rounded-[14px] bg-green-soft p-4 text-sm text-green">
            <b>How your order arrives</b>
            <p className="leading-normal text-green-hover">
              {freshSelected && boxSelected
                ? `Fresh items come tonight, ${DELIVERY.freshSlot}. Everything else is packed into one box at our Colombo hub and arrives ${DELIVERY.boxDay.split(',')[0]}.`
                : freshSelected
                  ? `Everything here is Pola Fresh: it comes tonight, ${DELIVERY.freshSlot}.`
                  : `Every shop sends its items to our Colombo hub. We pack them into one box that arrives ${DELIVERY.boxDay}.`}
            </p>
          </div>
        </motion.aside>
      </div>
    </div>
  )
}
