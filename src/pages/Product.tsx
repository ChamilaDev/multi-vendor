import {
  ArrowRight,
  BadgeCheck,
  Banknote,
  Check,
  ChevronRight,
  MessageSquare,
  PenLine,
  ShoppingBag,
  Store,
  ThumbsUp,
  Truck,
  Undo2,
  ZoomIn,
} from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type MouseEvent } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { toast } from 'sonner'

import { QtyStepper } from '@/components/shop/AddToCartButton'
import { Breadcrumb } from '@/components/shop/Breadcrumb'
import { ProductCard } from '@/components/shop/ProductCard'
import { ProductImage } from '@/components/shop/ProductImage'
import { Stars } from '@/components/shop/Stars'
import { WishButton } from '@/components/shop/WishButton'
import { Button, buttonVariants } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Reveal } from '@/components/ui/reveal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { DELIVERY, PRODUCTS, SHIRT_DETAIL, type Product, type Vendor } from '@/data/catalog'
import { genericCopy, SHIRT_COPY, SHIRT_TONES, SIZE_TABLE, type ProductCopy, type Review } from '@/data/product-copy'
import { COD_LIMIT, existing } from '@/lib/filters'
import { ease, pop, rise } from '@/lib/motion'
import { percentOff, productBySlug, productsByVendor, vendorById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useCart } from '@/store/cart'
import { useWishlist } from '@/store/wishlist'
import NotFound from '@/pages/NotFound'

const byReviews = (a: Product, b: Product) => b.reviews - a.reviews

/* ── Gallery ─────────────────────────────────────────────────── */

function Gallery({ product: p, images, tone, tint, index, onIndex }: { product: Product; images: string[]; tone: string; tint?: string; index: number; onIndex: (i: number) => void }) {
  const off = percentOff(p)
  const [origin, setOrigin] = useState('50% 50%')
  const onMove = (e: MouseEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    setOrigin(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`)
  }
  // Tint only the garment photos (not the weaver at the loom).
  const tinted = tint && index < 4

  return (
    <div className="flex flex-col-reverse gap-3.5 sm:flex-row sm:items-start">
      {images.length > 1 && (
        <ul className="flex gap-2.5 overflow-x-auto sm:w-[78px] sm:shrink-0 sm:flex-col sm:overflow-visible" aria-label="Photos">
          {images.map((src, i) => (
            <li key={src}>
              <button
                type="button"
                onClick={() => onIndex(i)}
                aria-label={`Show photo ${i + 1}`}
                aria-pressed={i === index}
                className={cn('block cursor-pointer overflow-hidden rounded-[10px] border-2 transition-colors', i === index ? 'border-ink' : 'border-transparent hover:border-line-2')}
              >
                <ProductImage src={src} alt="" tone={i === 0 ? tone : p.tone} sizes="80px" zoom={false} className="h-[76px] w-[62px] sm:h-[92px] sm:w-[74px]" />
              </button>
            </li>
          ))}
        </ul>
      )}
      <div
        onMouseMove={onMove}
        onMouseLeave={() => setOrigin('50% 50%')}
        className="group/zoom relative aspect-[4/5] flex-1 cursor-zoom-in overflow-hidden rounded-[20px]"
      >
        <div
          className="absolute inset-0 transition-transform duration-300 ease-out group-hover/zoom:scale-[1.8]"
          style={{ transformOrigin: origin }}
        >
          <AnimatePresence initial={false} mode="popLayout">
            <motion.div key={images[index]} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease }} className="absolute inset-0">
              <ProductImage
                src={images[index]}
                alt={index === 0 ? p.imageAlt : `${p.name}, photo ${index + 1}`}
                tone={index === 0 ? tone : p.tone}
                priority
                zoom={false}
                sizes="(max-width: 1024px) 100vw, 640px"
                className="size-full transition-[background-color] duration-500"
              />
            </motion.div>
          </AnimatePresence>
          {tinted && <span aria-hidden="true" className="absolute inset-0 opacity-55 mix-blend-color transition-colors duration-500" style={{ backgroundColor: tint }} />}
        </div>
        {off !== null && (
          <span className="absolute top-4 left-4 inline-flex h-[26px] items-center rounded-sm bg-red px-2 text-[13px] font-bold text-white">{off}% off</span>
        )}
        <WishButton productId={p.id} name={p.name} className="absolute top-3.5 right-3.5 size-10" />
        <span className="pointer-events-none absolute right-4 bottom-3.5 hidden items-center gap-1.5 rounded-full bg-surface/85 px-2.5 py-1.5 text-xs font-semibold transition-opacity group-hover/zoom:opacity-0 md:inline-flex">
          <ZoomIn aria-hidden="true" className="size-3.5" />
          Hover to zoom
        </span>
      </div>
    </div>
  )
}

/* ── Buy box ─────────────────────────────────────────────────── */

const SIZES = SHIRT_DETAIL.sizes
const COLORS = SHIRT_DETAIL.colors

function BuyBox({ product: p, vendor: v, copy, color, onColor, onSize, size, onShowSizeGuide }: { product: Product; vendor: Vendor; copy: ProductCopy; color: number; onColor: (i: number) => void; size: number; onSize: (i: number) => void; onShowSizeGuide: () => void }) {
  const navigate = useNavigate()
  const add = useCart((s) => s.add)
  const [qty, setQty] = useState(1)
  const [added, setAdded] = useState(false)
  const variants = p.id === SHIRT_DETAIL.productId
  const variant = variants ? `${COLORS[color].name} · ${SIZES[size].name}` : undefined
  const stock = variants ? SIZES[size].stock : null
  const lineTotal = p.price * qty
  const fresh = !!p.fresh

  const changeQty = (n: number) => {
    setQty(Math.max(1, Math.min(9, n)))
    setAdded(false)
  }

  return (
    <div className="flex flex-col gap-[18px]">
      <Link to={`/shop/${v.id}`} className="inline-flex items-center gap-2.5 self-start rounded-full border border-line bg-surface py-1.5 pr-3 pl-1.5 transition-colors hover:border-ink">
        <span aria-hidden="true" className="grid size-7 place-items-center rounded-full text-[11px] font-extrabold text-white" style={{ backgroundColor: v.color }}>
          {v.initials}
        </span>
        <b className="text-[13.5px]">{v.name}</b>
        {v.verified && (
          <span className="inline-flex h-[22px] items-center gap-1 rounded-sm bg-green-soft px-[7px] text-[11.5px] font-bold text-green">
            <BadgeCheck aria-hidden="true" className="size-3" />
            Verified
          </span>
        )}
        <ChevronRight aria-hidden="true" className="size-3.5 text-ink-3" />
      </Link>

      <h1 className="text-h1 text-[clamp(28px,2.7vw,38px)]">{copy.title}</h1>

      <div className="flex flex-wrap items-center gap-x-3.5 gap-y-1 text-[13.5px] text-ink-2">
        <span className="inline-flex items-center gap-1.5">
          <Stars value={p.rating} />
          <b className="text-ink">{p.rating.toFixed(1)}</b>
          <a href="#reviews" className="underline underline-offset-2 hover:text-ink">
            {p.reviews.toLocaleString('en-US')} reviews
          </a>
        </span>
        {copy.sold && (
          <>
            <span aria-hidden="true">·</span>
            <span>{copy.sold.toLocaleString('en-US')} sold</span>
          </>
        )}
        <span aria-hidden="true">·</span>
        <span className="font-semibold text-green">{fresh ? 'Picked today' : stock === 0 ? 'Sold out in this size' : 'In stock'}</span>
      </div>

      <div className="flex flex-col gap-1.5 border-y border-dashed border-line-2 py-[18px]">
        <div className="flex flex-wrap items-baseline gap-3">
          <span className="price text-[40px] leading-none">{formatRs(p.price)}</span>
          {p.was && p.was > p.price && (
            <>
              <s className="text-[17px] text-ink-4">
                <span className="sr-only">was </span>
                {formatRs(p.was)}
              </s>
              <span className="inline-flex h-[22px] items-center rounded-sm bg-red-soft px-[7px] text-[11.5px] font-bold text-red-hover">Save {formatRs(p.was - p.price)}</span>
            </>
          )}
        </div>
        {p.price >= 3000 && (
          <span className="text-[13.5px] text-ink-2">
            Or 3 interest-free payments of <b className="text-ink">{formatRs(Math.ceil(p.price / 3))}</b> with Pola Pay Later
          </span>
        )}
      </div>

      {variants && (
        <>
          <div className="flex flex-col gap-2.5">
            <span className="text-[13.5px]">
              <b>Colour:</b> {COLORS[color].name}
            </span>
            <div role="group" aria-label="Colour" className="flex gap-2.5">
              {COLORS.map((c, i) => (
                <button
                  key={c.name}
                  type="button"
                  aria-label={c.name}
                  aria-pressed={i === color}
                  onClick={() => {
                    onColor(i)
                    setAdded(false)
                  }}
                  className={cn('size-11 cursor-pointer rounded-full border-2 bg-surface p-[3px] transition-colors', i === color ? 'border-ink' : 'border-line-2 hover:border-ink-3')}
                >
                  <span className="block size-full rounded-full" style={{ backgroundColor: c.hex }} />
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between text-[13.5px]">
              <b>Size: {SIZES[size].name}</b>
              <button type="button" onClick={onShowSizeGuide} className="cursor-pointer text-ink-2 underline underline-offset-2 hover:text-ink">
                Size guide
              </button>
            </div>
            <div role="group" aria-label="Size" className="flex flex-wrap gap-2">
              {SIZES.map((s, i) => {
                const soldOut = s.stock === 0
                return (
                  <button
                    key={s.name}
                    type="button"
                    aria-pressed={i === size}
                    disabled={soldOut}
                    onClick={() => {
                      onSize(i)
                      setAdded(false)
                    }}
                    className={cn(
                      'h-[46px] min-w-14 cursor-pointer rounded-lg border-[1.5px] px-3 font-semibold transition-colors',
                      i === size ? 'border-ink bg-ink text-white' : 'border-line-2 bg-surface hover:border-ink',
                      soldOut && 'cursor-not-allowed text-ink-4 line-through hover:border-line-2',
                    )}
                  >
                    {s.name}
                    {soldOut && <span className="sr-only"> (sold out)</span>}
                  </button>
                )
              })}
            </div>
            <span className="text-xs font-semibold text-amber" aria-live="polite">
              {stock !== null && (stock <= 3 ? `Only ${stock} left in ${SIZES[size].name}` : `${stock} in stock`)}
            </span>
          </div>
        </>
      )}

      <div className="flex flex-wrap gap-2.5 sm:flex-nowrap">
        <QtyStepper big tone="outline" qty={qty} label={p.name} onDec={() => changeQty(qty - 1)} onInc={() => changeQty(qty + 1)} />
        <div className="relative min-w-0 flex-1 max-sm:order-last max-sm:basis-full">
          <AnimatePresence mode="wait" initial={false}>
            {added ? (
              <motion.div key="added" variants={pop} initial="hidden" animate="show" exit="exit" className="h-full">
                <Link to="/cart" className={cn(buttonVariants({ variant: 'green', size: 'lg' }), 'w-full')}>
                  <Check aria-hidden="true" className="size-[18px]" />
                  Added · View cart
                </Link>
              </motion.div>
            ) : (
              <motion.div key="add" variants={pop} initial="hidden" animate="show" exit="exit" className="h-full">
                <Button
                  size="lg"
                  className="w-full"
                  disabled={stock === 0}
                  onClick={() => {
                    add(p.id, qty, variant)
                    setAdded(true)
                  }}
                >
                  <ShoppingBag aria-hidden="true" className="size-[18px]" />
                  Add to cart · {formatRs(lineTotal)}
                </Button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
        <WishButton productId={p.id} name={p.name} className="size-[54px] shrink-0 max-sm:ml-auto rounded-xl border-[1.5px] border-line-2 shadow-none hover:scale-100 hover:border-ink" />
      </div>

      <Button
        variant="outline"
        size="lg"
        disabled={stock === 0}
        onClick={() => {
          const q = new URLSearchParams({ buy: p.id, qty: String(qty) })
          if (variant) q.set('variant', variant)
          navigate(`/checkout?${q}`)
        }}
      >
        Buy now
      </Button>

      <ul className="rounded-2xl border border-line bg-surface px-[18px] py-1">
        <li className="flex items-center gap-3.5 border-b border-line py-3.5">
          <Truck aria-hidden="true" className="size-5 shrink-0" />
          <div className="flex flex-1 flex-col">
            <b className="text-[13.5px]">{fresh ? `Tonight, ${DELIVERY.freshSlot}, with Pola Fresh` : `Delivered ${DELIVERY.boxDay}`}</b>
            <span className="text-xs text-ink-3">
              To Colombo 05 · free over {formatRs(DELIVERY.freeOver)}
              {fresh && ` · order by ${DELIVERY.freshCutoff}`}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={() => toast('Delivering to Colombo 05', { description: 'Other delivery areas arrive with accounts.' })}>
            Change
          </Button>
        </li>
        <li className="flex items-center gap-3.5 border-b border-line py-3.5">
          <Banknote aria-hidden="true" className="size-5 shrink-0" />
          <div className="flex flex-col">
            <b className="text-[13.5px]">{p.price <= COD_LIMIT ? 'Cash on delivery available' : 'Card, bank transfer or Pay Later'}</b>
            <span className="text-xs text-ink-3">{p.price <= COD_LIMIT ? 'Card, bank transfer and Pay Later too' : `Cash on delivery is for orders up to ${formatRs(COD_LIMIT)}`}</span>
          </div>
        </li>
        <li className="flex items-center gap-3.5 py-3.5">
          <Undo2 aria-hidden="true" className="size-5 shrink-0" />
          <div className="flex flex-col">
            <b className="text-[13.5px]">{fresh ? 'Fresh or your money back' : '7-day free returns'}</b>
            <span className="text-xs text-ink-3">{fresh ? 'Tell us within 24 hours for a full refund' : 'We collect it from your door'}</span>
          </div>
        </li>
      </ul>
    </div>
  )
}

/* ── Often bought together ───────────────────────────────────── */

function Bundle({ ids, mainId, variant }: { ids: string[]; mainId: string; variant?: string }) {
  const items = existing(ids)
  const navigate = useNavigate()
  const add = useCart((s) => s.add)
  const [off, setOff] = useState<string[]>([])
  const chosen = items.filter((p) => !off.includes(p.id))
  const total = chosen.reduce((s, p) => s + p.price, 0)
  const shops = new Set(chosen.map((p) => p.vendorId)).size
  if (items.length < 2) return null

  return (
    <Reveal aria-labelledby="bundle-h" className="wrap pt-14">
      <div className="grid grid-cols-1 items-center gap-7 rounded-2xl border border-line bg-surface px-6 py-[22px] lg:grid-cols-[minmax(0,1fr)_300px]">
        <div className="flex flex-col gap-3.5">
          <h2 id="bundle-h" className="text-h2">
            Often bought together
          </h2>
          <ul className="flex flex-wrap gap-3">
            {items.map((p) => {
              const on = !off.includes(p.id)
              const v = vendorById(p.vendorId)
              return (
                <li key={p.id} className="max-sm:w-full">
                  <button
                    type="button"
                    aria-pressed={on}
                    onClick={() => setOff((o) => (on ? [...o, p.id] : o.filter((x) => x !== p.id)))}
                    className={cn(
                      'flex cursor-pointer items-center gap-3 max-sm:w-full rounded-[14px] border-[1.5px] bg-surface py-2.5 pr-3.5 pl-2.5 text-left transition-[border-color,opacity] duration-200',
                      on ? 'border-ink' : 'border-line opacity-60 hover:opacity-100',
                    )}
                  >
                    <ProductImage src={p.image} alt="" tone={p.tone} sizes="60px" zoom={false} className="size-[60px] shrink-0 rounded-[10px]" />
                    <span className="flex flex-col">
                      <span className="max-w-[180px] truncate text-[13.5px] font-semibold">{p.name}</span>
                      <span className="text-xs text-ink-3">{v?.name}</span>
                      <span className="price text-[15px]">{formatRs(p.price)}</span>
                    </span>
                    <span aria-hidden="true" className={cn('ml-1 grid size-[18px] place-items-center rounded-sm border-[1.5px]', on ? 'border-ink bg-ink text-white' : 'border-line-2')}>
                      {on && <Check className="size-3" strokeWidth={3} />}
                    </span>
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
        <div className="flex flex-col gap-2.5 border-t border-dashed border-line-2 pt-5 lg:border-t-0 lg:border-l lg:pt-0 lg:pl-6">
          <span className="text-[13.5px] text-ink-2" aria-live="polite">
            {chosen.length} {chosen.length === 1 ? 'item' : 'items'} from {shops} {shops === 1 ? 'shop' : 'shops'}
          </span>
          <AnimatePresence mode="popLayout" initial={false}>
            <motion.span key={total} initial={{ y: -8, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.3, ease }} className="price text-[28px]">
              {formatRs(total)}
            </motion.span>
          </AnimatePresence>
          <span className="text-xs font-semibold text-green">Arrives together in one box</span>
          <Button
            disabled={chosen.length === 0}
            onClick={() => {
              chosen.forEach((p) => add(p.id, 1, p.id === mainId ? variant : undefined))
              toast.success(`${chosen.length} ${chosen.length === 1 ? 'item' : 'items'} added to your cart`, { action: { label: 'View cart', onClick: () => navigate('/cart') } })
            }}
          >
            Add all to cart
          </Button>
        </div>
      </div>
    </Reveal>
  )
}

/* ── Tabs + seller card ──────────────────────────────────────── */

function SellerCard({ vendor: v }: { vendor: Vendor }) {
  const following = useWishlist((s) => s.shops.includes(v.id))
  const toggleFollow = useWishlist((s) => s.toggleFollow)
  return (
    <div className="flex flex-col gap-3.5 self-start rounded-2xl border border-line bg-surface p-5">
      <div className="flex items-center gap-3.5">
        <span aria-hidden="true" className="grid size-[52px] shrink-0 place-items-center rounded-[14px] font-display text-lg font-extrabold text-white" style={{ backgroundColor: v.color }}>
          {v.initials}
        </span>
        <div className="flex min-w-0 flex-1 flex-col">
          <b className="truncate font-display text-[19px]">{v.name}</b>
          <span className="text-xs text-ink-3">
            {v.location} · {(v.followers + (following ? 1 : 0)).toLocaleString('en-US')} followers
          </span>
        </div>
        <Button variant={following ? 'ink' : 'outline'} size="sm" aria-pressed={following} onClick={() => toggleFollow(v.id)}>
          {following ? 'Following' : 'Follow'}
        </Button>
      </div>
      <dl className="grid grid-cols-3 gap-2 text-center">
        {[
          [v.rating.toFixed(1), 'Rating'],
          [v.sales.toLocaleString('en-US'), 'Sales'],
          [`${v.shipsWithinHours} h`, 'Ships within'],
        ].map(([value, label]) => (
          <div key={label} className="flex flex-col-reverse rounded-lg bg-paper p-2.5">
            <dt className="text-xs text-ink-3">{label}</dt>
            <dd className="price text-[19px]">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="flex gap-2">
        <Link to={`/shop/${v.id}`} className={cn(buttonVariants({ size: 'sm' }), 'flex-1')}>
          <Store aria-hidden="true" />
          Visit shop
        </Link>
        <Button variant="outline" size="sm" className="flex-1" onClick={() => toast(`Message ${v.name}`, { description: 'Messaging opens with accounts. The shop usually replies within 2 hours.' })}>
          <MessageSquare aria-hidden="true" />
          Message
        </Button>
      </div>
    </div>
  )
}

function InfoTabs({ product: p, vendor: v, copy, tab, onTab }: { product: Product; vendor: Vendor; copy: ProductCopy; tab: string; onTab: (t: string) => void }) {
  const sizeGuide = p.id === SHIRT_DETAIL.productId
  const qCount = sizeGuide ? 12 : copy.questions.length
  return (
    <Reveal id="details" aria-label="Product details" className="wrap scroll-mt-4 pt-12">
      <Tabs value={tab} onValueChange={onTab}>
        <TabsList variant="line" className="w-full justify-start overflow-x-auto">
          <TabsTrigger value="details">Details</TabsTrigger>
          <TabsTrigger value="care">{copy.careTitle}</TabsTrigger>
          {sizeGuide && <TabsTrigger value="size">Size guide</TabsTrigger>}
          <TabsTrigger value="qa">Questions ({qCount})</TabsTrigger>
        </TabsList>
        <div className="grid gap-12 pt-7 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
          <div>
            <TabsContent value="details" className="flex flex-col gap-3.5 text-base leading-[1.65]">
              {copy.details.map((d) => (
                <p key={d}>{d}</p>
              ))}
              <ul className="list-disc pl-5 text-ink-2">
                {copy.bullets.map((b) => (
                  <li key={b}>{b}</li>
                ))}
              </ul>
            </TabsContent>
            <TabsContent value="care" className="text-base leading-[1.65]">
              <p>{copy.care}</p>
            </TabsContent>
            {sizeGuide && (
              <TabsContent value="size">
                <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
                  <table className="w-full text-[14px]">
                    <caption className="sr-only">Size guide for the {p.name}</caption>
                    <thead className="bg-sunken text-left text-ink-3">
                      <tr>
                        <th scope="col" className="w-1/4 px-4 py-3 font-semibold">
                          Size
                        </th>
                        {SIZE_TABLE.columns.map((c) => (
                          <th key={c} scope="col" className="w-1/4 px-4 py-3 font-semibold">
                            {c}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {SIZE_TABLE.rows.map(([size, ...cells]) => (
                        <tr key={size} className="border-t border-line">
                          <th scope="row" className="px-4 py-3 text-left font-semibold">
                            {size}
                          </th>
                          {cells.map((c, i) => (
                            <td key={i} className="px-4 py-3 tabular-nums">
                              {c}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </TabsContent>
            )}
            <TabsContent value="qa" className="flex flex-col gap-4">
              {copy.questions.map((q) => (
                <div key={q.q} className="flex flex-col gap-1">
                  <b>{q.q}</b>
                  <span className="text-ink-2">
                    {q.a} ·{' '}
                    <i>
                      {v.name}, {q.when}
                    </i>
                  </span>
                </div>
              ))}
            </TabsContent>
          </div>
          <SellerCard vendor={v} />
        </div>
      </Tabs>
    </Reveal>
  )
}

/* ── Reviews ─────────────────────────────────────────────────── */

type ReviewFilter = 'all' | 'photos' | 'five' | 'fit'

function ReviewCard({ review: r }: { review: Review }) {
  const [helped, setHelped] = useState(false)
  return (
    <article className="flex flex-col gap-2.5 border-t border-line py-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span aria-hidden="true" className="grid size-9 place-items-center rounded-full text-[13px] font-bold" style={{ backgroundColor: r.tone }}>
            {r.initials}
          </span>
          <div className="flex flex-col">
            <b className="text-[13.5px]">{r.name}</b>
            <span className="text-xs text-ink-3">{r.meta}</span>
          </div>
        </div>
        <Stars value={r.stars} />
      </div>
      <b>{r.title}</b>
      <p className="leading-[1.6] text-ink-2">{r.body}</p>
      {r.photos && (
        <div className="flex gap-2">
          {r.photos.map((src, i) => (
            <ProductImage key={src} src={src} alt={`Photo ${i + 1} from ${r.name}`} sizes="84px" zoom={false} className="size-[84px] rounded-[10px]" />
          ))}
        </div>
      )}
      <div className="flex flex-wrap items-center gap-2">
        <Button variant={helped ? 'ink' : 'outline'} size="sm" aria-pressed={helped} onClick={() => setHelped((h) => !h)}>
          <ThumbsUp aria-hidden="true" className={cn(helped && 'fill-current')} />
          Helpful ({r.helpful + (helped ? 1 : 0)})
        </Button>
        <span className="inline-flex h-[22px] items-center rounded-sm bg-green-soft px-[7px] text-[11.5px] font-bold text-green">Verified purchase</span>
      </div>
    </article>
  )
}

function Reviews({ product: p, copy }: { product: Product; copy: ProductCopy }) {
  const [filter, setFilter] = useState<ReviewFilter>('all')
  const dist = copy.distribution
  const total = Object.values(dist).reduce((a, b) => a + b, 0)
  const filters: { id: ReviewFilter; label: string }[] = [
    { id: 'all', label: 'All' },
    { id: 'photos', label: 'With photos' },
    { id: 'five', label: '5 stars' },
    ...(copy.reviews.some((r) => r.fit) ? [{ id: 'fit' as const, label: 'Fit' }] : []),
  ]
  const shown = copy.reviews.filter((r) => (filter === 'photos' ? r.photos?.length : filter === 'five' ? r.stars === 5 : filter === 'fit' ? r.fit : true))

  return (
    <Reveal id="reviews" aria-labelledby="reviews-h" className="wrap scroll-mt-4 pt-14">
      <div className="grid gap-12 lg:grid-cols-[320px_minmax(0,1fr)]">
        <div className="flex flex-col gap-3.5">
          <h2 id="reviews-h" className="text-h1">
            Reviews
          </h2>
          <div className="flex items-end gap-3">
            <span className="price text-[64px] leading-[.9]">{p.rating.toFixed(1)}</span>
            <div className="flex flex-col pb-1.5">
              <Stars value={p.rating} />
              <span className="text-xs text-ink-3">{p.reviews.toLocaleString('en-US')} reviews</span>
            </div>
          </div>
          <ul className="flex flex-col gap-[7px]" aria-label="Rating distribution">
            {([5, 4, 3, 2, 1] as const).map((s) => (
              <li key={s} className="flex items-center gap-2.5 text-xs">
                <span className="w-3">{s}</span>
                <span className="sr-only"> stars:</span>
                <span className="h-2 flex-1 overflow-hidden rounded-[3px] bg-hover" aria-hidden="true">
                  <motion.span
                    className="block h-full origin-left rounded-[3px] bg-star"
                    initial={{ scaleX: 0 }}
                    whileInView={{ scaleX: dist[s] / total }}
                    viewport={{ once: true }}
                    transition={{ duration: 1.1, ease }}
                  />
                </span>
                <span className="w-[38px] text-right text-ink-3 tabular-nums">{dist[s].toLocaleString('en-US')}</span>
              </li>
            ))}
          </ul>
          {copy.fit !== undefined && (
            <div className="flex flex-col gap-1.5 rounded-xl bg-paper p-3.5">
              <b className="text-[13.5px]" id="fit-label">
                Fit
              </b>
              <div className="flex justify-between text-xs text-ink-3">
                <span>Runs small</span>
                <span>True to size</span>
                <span>Runs big</span>
              </div>
              <div
                role="meter"
                aria-labelledby="fit-label"
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(copy.fit * 100)}
                aria-valuetext="Slightly big: most buyers say true to size"
                className="relative h-1.5 rounded-[3px] bg-hover"
              >
                <motion.span
                  className="absolute -top-1 size-3.5 -translate-x-1/2 rounded-full border-2 border-white bg-ink"
                  initial={{ left: '50%' }}
                  whileInView={{ left: `${copy.fit * 100}%` }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.8, ease }}
                />
              </div>
            </div>
          )}
          <Button variant="outline" onClick={() => toast('Thanks! Reviews open once your order arrives.')}>
            <PenLine aria-hidden="true" />
            Write a review
          </Button>
        </div>

        <div className="flex flex-col">
          <div role="group" aria-label="Filter reviews" className="flex flex-wrap gap-1.5 pb-3.5">
            {filters.map((f) => (
              <Chip key={f.id} selected={filter === f.id} onClick={() => setFilter(f.id)}>
                {f.label}
              </Chip>
            ))}
          </div>
          <motion.div layout>
            <AnimatePresence mode="popLayout" initial={false}>
              {shown.map((r) => (
                <motion.div key={r.name} layout initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.3, ease }}>
                  <ReviewCard review={r} />
                </motion.div>
              ))}
            </AnimatePresence>
            {shown.length === 0 && <p className="border-t border-line py-6 text-ink-3">No reviews like that yet.</p>}
          </motion.div>
        </div>
      </div>
    </Reveal>
  )
}

/* ── Page ────────────────────────────────────────────────────── */

function ProductView({ product: p, vendor: v }: { product: Product; vendor: Vendor }) {
  const isShirt = p.id === SHIRT_DETAIL.productId
  const copy = isShirt
    ? SHIRT_COPY
    : genericCopy(p, v, {
        sameShop: productsByVendor(v.id).sort(byReviews),
        sameAisle: PRODUCTS.filter((x) => x.aisle === p.aisle).sort(byReviews),
        top: [...PRODUCTS].sort(byReviews),
      })
  const images = isShirt ? SHIRT_DETAIL.gallery : [p.image]

  const [color, setColor] = useState(0)
  const [size, setSize] = useState(Math.max(0, SIZES.findIndex((s) => s.name === 'L')))
  const [photo, setPhoto] = useState(0)
  const [tab, setTab] = useState('details')

  const colorName = COLORS[color].name
  const tone = isShirt ? (SHIRT_TONES[colorName] ?? p.tone) : p.tone
  // Sand is the photographed colour; other colours tint the garment photos.
  const tint = isShirt && color > 0 ? COLORS[color].hex : undefined
  const variant = isShirt ? `${colorName} · ${SIZES[size].name}` : undefined
  const more = existing(copy.more)

  return (
    <>
      <div className="wrap pt-[22px]">
        <Breadcrumb items={copy.crumbs} />
        <div className="mt-[18px] grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,1fr)] lg:gap-12">
          <motion.div variants={rise} initial="hidden" animate="show" custom={0}>
            <Gallery product={p} images={images} tone={tone} tint={tint} index={photo} onIndex={setPhoto} />
          </motion.div>
          <motion.div variants={rise} initial="hidden" animate="show" custom={0.07}>
            <BuyBox
              product={p}
              vendor={v}
              copy={copy}
              color={color}
              onColor={(i) => {
                setColor(i)
                setPhoto(0)
              }}
              size={size}
              onSize={setSize}
              onShowSizeGuide={() => {
                setTab('size')
                document.getElementById('details')?.scrollIntoView({ behavior: 'smooth', block: 'start' })
              }}
            />
          </motion.div>
        </div>
      </div>

      <Bundle ids={copy.bundle} mainId={p.id} variant={variant} />
      <InfoTabs product={p} vendor={v} copy={copy} tab={tab} onTab={setTab} />
      <Reviews product={p} copy={copy} />

      {more.length > 0 && (
        <Reveal aria-labelledby="more-h" className="wrap pt-14 pb-20">
          <div className="mb-[18px] flex items-center justify-between gap-3">
            <h2 id="more-h" className="text-h1">
              You might also like
            </h2>
            <Link to={`/aisle/${p.aisle}`} className={buttonVariants({ variant: 'ghost' })}>
              See more
              <ArrowRight aria-hidden="true" className="size-4" />
            </Link>
          </div>
          <ul className="grid grid-cols-2 gap-[18px] md:grid-cols-3 lg:grid-cols-5">
            {more.map((x) => (
              <li key={x.id}>
                <ProductCard product={x} />
              </li>
            ))}
          </ul>
        </Reveal>
      )}
    </>
  )
}

export default function ProductPage() {
  const { slug = '' } = useParams()
  const product = productBySlug(slug)
  const vendor = product && vendorById(product.vendorId)
  if (!product || !vendor) return <NotFound title="We couldn’t find that product." body="It may have sold out for good, or the link is mistyped. The rest of the market is still open." />
  // Key on the product so gallery, size and quantity reset when moving between products.
  return <ProductView key={product.id} product={product} vendor={vendor} />
}

