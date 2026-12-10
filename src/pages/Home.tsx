import { ArrowRight, Banknote, Package, ShieldCheck, Store, Truck, Undo2, type LucideIcon } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { AisleTile } from '@/components/shop/AisleTile'
import { Countdown } from '@/components/shop/Countdown'
import { Marquee } from '@/components/shop/Marquee'
import { ProductCard } from '@/components/shop/ProductCard'
import { ProductImage } from '@/components/shop/ProductImage'
import { ShopCard } from '@/components/shop/ShopCard'
import { VendorDot } from '@/components/shop/VendorBadge'
import { buttonVariants } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Kicker } from '@/components/ui/kicker'
import { Reveal } from '@/components/ui/reveal'
import { Segmented } from '@/components/ui/segmented'
import { AISLES, DEALS, DELIVERY, TONES, type AisleId, type Product } from '@/data/catalog'
import { draw, ease, float, inView, reveal, rise, stagger } from '@/lib/motion'
import { cartTotals, productById, vendorById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'

const products = (ids: string[]) => ids.map(productById).filter((p): p is Product => p !== undefined)

/* ── Shared bits ─────────────────────────────────────────────── */

function SectionHead({ kicker, title, action, kickerClass, children }: { kicker: string; title: string; action?: ReactNode; kickerClass?: string; children?: ReactNode }) {
  return (
    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
      <div className="flex flex-wrap items-end gap-x-[18px] gap-y-3">
        <div className="flex flex-col gap-1.5">
          <Kicker className={kickerClass}>{kicker}</Kicker>
          <h2 className="text-d2">{title}</h2>
        </div>
        {children}
      </div>
      {action}
    </div>
  )
}

function TextLink({ to, children }: { to: string; children: ReactNode }) {
  return (
    <Link to={to} className={buttonVariants({ variant: 'ghost' })}>
      {children}
      <ArrowRight aria-hidden="true" className="size-4" />
    </Link>
  )
}

/** Product grid whose cards animate in, out and into place when the filter changes. */
function AnimatedGrid({ items, className }: { items: Product[]; className?: string }) {
  return (
    <motion.ul layout className={cn('grid grid-cols-2 gap-x-[18px] gap-y-5', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {items.map((p) => (
          <motion.li
            key={p.id}
            layout
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.3, ease }}
          >
            <ProductCard product={p} />
          </motion.li>
        ))}
      </AnimatePresence>
    </motion.ul>
  )
}

/* ── 1. Hero ─────────────────────────────────────────────────── */

const RECEIPT = products(['onion', 'serum', 'shirt', 'curry'])
const receiptTotals = cartTotals(RECEIPT.map((p) => ({ productId: p.id, qty: 1 })))

const PHOTOS: { src: string; alt: string; tone: string; rotate: number; duration: number; delay: number; className: string }[] = [
  { src: '/images/scenes/hero-produce-crate.jpg', alt: 'A wooden crate of fresh vegetables at a market', tone: TONES.fresh, rotate: -2, duration: 7, delay: 0, className: 'top-7 left-7 w-[54%] max-w-[340px] aspect-[4/5]' },
  { src: '/images/products/serum.jpg', alt: 'Amber dropper bottle of night serum', tone: TONES.beauty, rotate: 3, duration: 8, delay: 1, className: 'top-16 right-[26px] w-[40%] max-w-[250px] aspect-square' },
  { src: '/images/products/shirt-worn.jpg', alt: 'Sand handloom linen shirt, worn', tone: TONES.fashion, rotate: -3, duration: 7.5, delay: 0.5, className: 'right-[26px] bottom-[34px] w-[40%] max-w-[230px] aspect-[3/4] xl:right-[54px] xl:w-[36%]' },
]

function Hero() {
  return (
    <section className="wrap pt-5 sm:pt-7">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1.18fr)_minmax(0,1fr)]">
        <motion.div
          variants={rise}
          initial="hidden"
          animate="show"
          custom={0}
          className="relative flex flex-col gap-[22px] overflow-hidden rounded-3xl border border-line bg-surface px-6 pt-9 pb-7 sm:px-[52px] sm:pt-[52px] sm:pb-10"
        >
          <Kicker>Open every day · 1,240 sellers</Kicker>
          <h1 className="text-display">
            The whole market,
            <br />
            <span className="relative whitespace-nowrap">
              one cart.
              <svg viewBox="0 0 300 18" preserveAspectRatio="none" aria-hidden="true" className="absolute inset-x-0 -bottom-2.5 h-4 w-full">
                <motion.path d="M3 12C60 4 140 3 297 9" fill="none" stroke="var(--red)" strokeWidth="5" strokeLinecap="round" {...draw(0.6)} />
              </svg>
            </span>
          </h1>
          <p className="max-w-[520px] text-[17px] leading-[1.55] text-ink-2 sm:text-lg">
            Onions from Pettah wholesalers, linen from Galle weavers and serum from a Colombo skin lab. Buy from independent sellers across Sri Lanka and get it all in one delivery.
          </p>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/aisle/groceries" className={buttonVariants({ size: 'lg' })}>
              Start shopping
              <ArrowRight aria-hidden="true" className="size-[18px]" />
            </Link>
            <Link to="/seller" className={buttonVariants({ size: 'lg', variant: 'outline' })}>
              <Store aria-hidden="true" className="size-[18px]" />
              Open a shop
            </Link>
          </div>
          <ul className="mt-auto flex flex-wrap gap-x-[22px] gap-y-2 border-t border-dashed border-line-2 pt-[22px] text-[13.5px] text-ink-2">
            {(
              [
                [Truck, 'Same day in Colombo'],
                [Banknote, 'Cash on delivery'],
                [Undo2, '7-day returns'],
              ] as [LucideIcon, string][]
            ).map(([Icon, label]) => (
              <li key={label} className="inline-flex items-center gap-2">
                <Icon aria-hidden="true" className="size-[18px]" />
                {label}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.div variants={rise} initial="hidden" animate="show" custom={0.07} className="relative min-h-[460px] overflow-hidden rounded-3xl bg-paper-2 sm:min-h-[560px] md:min-h-[640px] lg:min-h-[560px]">
          {PHOTOS.map((ph) => (
            <motion.div
              key={ph.src}
              className={cn('absolute', ph.className)}
              style={{ rotate: ph.rotate }}
              {...float(ph.rotate, ph.duration, ph.delay)}
            >
              <ProductImage src={ph.src} alt={ph.alt} tone={ph.tone} priority zoom={false} sizes="(max-width: 1024px) 50vw, 340px" className="size-full rounded-[18px]" />
            </motion.div>
          ))}

          <div className="absolute bottom-4 left-4 w-[min(260px,calc(100%-32px))] xl:w-[300px] rounded-2xl border border-line bg-surface px-[18px] py-4 shadow-pop sm:bottom-7 sm:left-7">
            <div className="flex items-center justify-between gap-2">
              <b className="text-[13.5px] whitespace-nowrap">Your cart · {receiptTotals.shops} shops</b>
              <span className="inline-flex h-[22px] shrink-0 items-center whitespace-nowrap gap-[5px] rounded-sm bg-green-soft px-[7px] text-[11.5px] font-bold text-green">
                <Truck aria-hidden="true" className="size-3" />
                One delivery
              </span>
            </div>
            <ul className="mt-3 flex flex-col gap-[9px]">
              {RECEIPT.map((p, i) => {
                const v = vendorById(p.vendorId)
                return (
                  <motion.li
                    key={p.id}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.5, ease, delay: 0.9 + i * 0.5 }}
                    className="flex items-center gap-2.5 text-[13.5px]"
                  >
                    {v && <VendorDot vendor={v} />}
                    <span className="min-w-0 flex-1 truncate">{p.name}</span>
                    <b className="tabular-nums">{formatRs(p.price)}</b>
                  </motion.li>
                )
              })}
            </ul>
            <hr className="mt-3 mb-2.5 border-line" />
            <div className="flex items-center justify-between">
              <span className="text-[13.5px] text-ink-2">Total, delivered</span>
              <span className="price text-xl">{formatRs(receiptTotals.total)}</span>
            </div>
          </div>
        </motion.div>
      </div>
    </section>
  )
}

/* ── 2. Aisles ───────────────────────────────────────────────── */

function Aisles() {
  return (
    <Reveal aria-label="Walk the aisles" className="wrap pt-14">
      <SectionHead kicker="Walk the aisles" title="What are you shopping for?" action={<TextLink to="/search">All {AISLES.length} aisles</TextLink>} />
      <motion.ul variants={stagger(0.05)} initial="hidden" whileInView="show" viewport={inView} className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-6">
        {AISLES.map((a) => (
          <motion.li key={a.id} variants={reveal}>
            <AisleTile aisle={a} className="h-full" />
          </motion.li>
        ))}
      </motion.ul>
    </Reveal>
  )
}

/* ── 3. Marquee ──────────────────────────────────────────────── */

const PROMISES = [
  `Pola Fresh: order by ${DELIVERY.freshCutoff}, delivered by 7 pm`,
  `Free delivery over ${formatRs(DELIVERY.freeOver)}`,
  'Pay in 3 with no interest over Rs 10,000',
  '7-day easy returns',
  'Every seller verified by our team',
]

/* ── 4. Deals ────────────────────────────────────────────────── */

function Deals() {
  return (
    <Reveal id="deals" aria-label="Deals of the day" className="wrap scroll-mt-4 pt-14">
      <SectionHead kicker="Today only" kickerClass="text-red" title="Deals of the day" action={<TextLink to="/search?sale=1">All 312 deals</TextLink>}>
        <Countdown className="pb-1.5" />
      </SectionHead>
      <ul className="grid grid-cols-2 gap-[18px] md:grid-cols-3 lg:grid-cols-5">
        {DEALS.map((d) => {
          const p = productById(d.productId)
          return p ? (
            <li key={p.id}>
              <ProductCard product={p} deal={d} />
            </li>
          ) : null
        })}
      </ul>
    </Reveal>
  )
}

/* ── 5. Pola Fresh ───────────────────────────────────────────── */

const FRESH_IDS = ['onion', 'kingcoco', 'banana', 'carrot', 'milk', 'eggs', 'pineapple', 'seer']
const FRESH_TABS: { id: string; label: string; ids: string[] | null }[] = [
  { id: 'all', label: 'All fresh', ids: null },
  { id: 'veg', label: 'Vegetables', ids: ['onion', 'carrot'] },
  { id: 'fruit', label: 'Fruit', ids: ['banana', 'pineapple', 'kingcoco'] },
  { id: 'dairy', label: 'Dairy & eggs', ids: ['milk', 'eggs'] },
]

function Fresh() {
  const [tab, setTab] = useState('all')
  const filter = FRESH_TABS.find((t) => t.id === tab)?.ids
  const items = products(FRESH_IDS.filter((id) => !filter || filter.includes(id)))

  return (
    <Reveal aria-labelledby="fresh-h" className="wrap pt-16">
      <div className="grid gap-[22px] xl:grid-cols-[380px_minmax(0,1fr)]">
        <div className="relative flex flex-col gap-4 overflow-hidden rounded-[22px] bg-green p-6 text-white sm:p-[30px] md:grid md:grid-cols-2 md:gap-x-7 md:[grid-template-areas:'text_img'_'btn_img'] xl:flex">
          <div className="flex flex-col gap-4 [grid-area:text]">
            <span className="mono-label text-white/70">Pola Fresh</span>
            <h2 id="fresh-h" className="font-display text-[clamp(32px,3vw,38px)] leading-none font-bold tracking-[-.03em]">
              Picked this morning. On your table tonight.
            </h2>
            <p className="leading-[1.55] text-white/80">
              Vegetables, fruit, fish and dairy from 86 farms and fishing families. Order by {DELIVERY.freshCutoff} for delivery the same evening.
            </p>
          </div>
          <ProductImage
            src="/images/scenes/fresh-farmer.jpg"
            alt="A farmer holding a basket of leafy greens"
            tone="var(--green-hover)"
            sizes="(max-width: 1280px) 45vw, 320px"
            zoom={false}
            className="min-h-[220px] flex-1 rounded-xl [grid-area:img]"
          />
          <Link to="/aisle/fresh" className={cn(buttonVariants({ size: 'lg' }), 'self-stretch bg-paper text-green [grid-area:btn] hover:bg-white md:self-end xl:self-stretch')}>
            Shop fresh
            <ArrowRight aria-hidden="true" className="size-[18px]" />
          </Link>
        </div>

        <div className="flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-h1">Fresh today</h3>
            <div role="group" aria-label="Filter fresh products" className="flex flex-wrap gap-1.5">
              {FRESH_TABS.map((t) => (
                <Chip key={t.id} selected={tab === t.id} onClick={() => setTab(t.id)}>
                  {t.label}
                </Chip>
              ))}
            </div>
          </div>
          <AnimatedGrid items={items} className="md:grid-cols-3 lg:grid-cols-4" />
        </div>
      </div>
    </Reveal>
  )
}

/* ── 6. Shops ────────────────────────────────────────────────── */

const SHOPS: { id: string; where: string }[] = [
  { id: 'spice', where: 'Kandy · since 1987' },
  { id: 'loom', where: 'Galle · 42 weavers' },
  { id: 'lotus', where: 'Colombo 07' },
  { id: 'clay', where: 'Kegalle · potters’ village' },
]

function Shops() {
  return (
    <Reveal aria-label="Shops worth following" className="wrap pt-[72px]">
      <SectionHead kicker="Meet the makers" title="Shops worth following" action={<TextLink to="/search?shops=1">Browse 1,240 shops</TextLink>} />
      <motion.ul variants={stagger(0.07)} initial="hidden" whileInView="show" viewport={inView} className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {SHOPS.map(({ id, where }) => {
          const v = vendorById(id)
          return v ? (
            <motion.li key={id} variants={reveal} className="flex">
              <ShopCard vendor={v} where={where} className="w-full" />
            </motion.li>
          ) : null
        })}
      </motion.ul>
    </Reveal>
  )
}

/* ── 7. Editorial banners ────────────────────────────────────── */

function Banner({ to, src, alt, tone, className, children, scrim }: { to: string; src: string; alt: string; tone: string; className?: string; children: ReactNode; scrim?: boolean }) {
  return (
    <Link to={to} className={cn('group/card relative block overflow-hidden rounded-[22px]', className)}>
      <ProductImage src={src} alt={alt} tone={tone} sizes="(max-width: 1024px) 100vw, 760px" className="absolute inset-0" />
      {scrim && <span aria-hidden="true" className="absolute inset-0 bg-linear-to-r from-paper/92 via-paper/60 to-transparent" />}
      {children}
    </Link>
  )
}

function ExploreLabel({ children }: { children: ReactNode }) {
  return (
    <span className="mt-1 inline-flex items-center gap-1.5 text-[13.5px] font-bold">
      {children}
      <ArrowRight aria-hidden="true" className="size-[15px] transition-transform duration-300 group-hover/card:translate-x-1" />
    </span>
  )
}

function Editorial() {
  return (
    <Reveal aria-label="Editorial" className="wrap pt-[72px]">
      <div className="grid gap-[18px] lg:grid-cols-[minmax(0,1.4fr)_minmax(0,1fr)]">
        <Banner to="/aisle/fashion" src="/images/scenes/fashion-handloom.jpg" alt="Handloom linen worn in an old coastal town" tone={TONES.fashion} className="min-h-[440px] lg:min-h-[420px]">
          <span className="absolute inset-x-4 bottom-4 flex flex-col gap-2.5 rounded-2xl bg-surface px-6 py-[22px] sm:inset-x-auto sm:bottom-[30px] sm:left-8 sm:max-w-[380px]">
            <span className="mono-label text-ink-3">Fashion · Handloom week</span>
            <b className="font-display text-[clamp(24px,2.4vw,30px)] leading-[1.05] tracking-[-.025em]">Woven slowly in the south. Up to 25% off.</b>
            <ExploreLabel>Shop the edit</ExploreLabel>
          </span>
        </Banner>
        <div className="grid gap-[18px] md:grid-cols-2 lg:grid-cols-1">
          <Banner to="/aisle/beauty" src="/images/scenes/beauty-ayurveda.jpg" alt="Herbal skincare bottles with leaves on stone" tone={TONES.beauty} scrim className="min-h-[200px]">
            <span className="absolute top-6 left-6 flex max-w-[260px] flex-col gap-1.5">
              <span className="mono-label text-ink-2">Beauty</span>
              <b className="font-display text-[26px] leading-[1.05] tracking-[-.02em]">Ayurveda, bottled in Colombo</b>
              <ExploreLabel>Explore</ExploreLabel>
            </span>
          </Banner>
          <Banner to="/aisle/home-living" src="/images/scenes/home-clay-cane.jpg" alt="Rattan and cane baskets in a bright room" tone={TONES.home} scrim className="min-h-[200px]">
            <span className="absolute top-6 left-6 flex max-w-[260px] flex-col gap-1.5">
              <span className="mono-label text-ink-2">Home &amp; Living</span>
              <b className="font-display text-[26px] leading-[1.05] tracking-[-.02em]">Clay, cane and rattan from village makers</b>
              <ExploreLabel>Explore</ExploreLabel>
            </span>
          </Banner>
        </div>
      </div>
    </Reveal>
  )
}

/* ── 8. Picked for you ───────────────────────────────────────── */

type RecTab = 'all' | 'groceries' | 'beauty' | 'home' | 'fashion'
const REC_IDS = ['tea', 'curry', 'kithul', 'serum', 'spf', 'soap', 'claypot', 'sandals', 'stacker', 'power', 'dress', 'yoga', 'rice', 'diapers', 'dogfood']
const REC_TABS: { value: RecTab; label: string; aisles: AisleId[] | null }[] = [
  { value: 'all', label: 'All', aisles: null },
  { value: 'groceries', label: 'Groceries', aisles: ['groceries', 'fresh'] },
  { value: 'beauty', label: 'Beauty', aisles: ['beauty'] },
  { value: 'home', label: 'Home', aisles: ['home-living'] },
  { value: 'fashion', label: 'Fashion', aisles: ['fashion'] },
]

function Picked() {
  const [tab, setTab] = useState<RecTab>('all')
  const aisles = REC_TABS.find((t) => t.value === tab)?.aisles
  const items = products(REC_IDS)
    .filter((p) => !aisles || aisles.includes(p.aisle))
    .slice(0, 10)

  return (
    <Reveal aria-label="Picked for you" className="wrap pt-[72px]">
      <SectionHead
        kicker="Picked for you"
        title="Because you bought tea and serum"
        action={<Segmented aria-label="Filter picks" value={tab} onValueChange={setTab} options={REC_TABS} className="max-w-full overflow-x-auto" />}
      />
      <AnimatedGrid items={items} className="md:grid-cols-3 lg:grid-cols-5" />
    </Reveal>
  )
}

/* ── 9. Promise strip ────────────────────────────────────────── */

const PROMISE_STRIP: { icon: LucideIcon; title: string; body: string; className: string }[] = [
  { icon: Package, title: 'Delivered together', body: 'Items from different shops are packed at our Colombo hub and arrive in one box.', className: 'md:pr-6' },
  { icon: Banknote, title: 'Pay how you like', body: 'Card, bank transfer, cash on delivery, or 3 interest-free payments.', className: 'border-t md:border-t-0 md:border-l md:pl-6 lg:pr-6' },
  { icon: Undo2, title: 'Easy returns', body: 'Changed your mind? Send it back within 7 days. We collect it.', className: 'border-t md:pr-6 lg:border-t-0 lg:border-l lg:pl-6' },
  { icon: ShieldCheck, title: 'Sellers we’ve met', body: 'Every shop is checked by our team before it can list a single product.', className: 'border-t md:border-l md:pl-6 lg:border-t-0' },
]

function PromiseStrip() {
  return (
    <Reveal aria-label="Our promises" className="wrap pt-[72px]">
      <ul className="grid border-t-[1.5px] border-b border-t-ink border-b-line md:grid-cols-2 lg:grid-cols-4">
        {PROMISE_STRIP.map(({ icon: Icon, title, body, className }) => (
          <li key={title} className={cn('flex flex-col gap-2 border-line py-[26px]', className)}>
            <Icon aria-hidden="true" className="size-7" />
            <b className="text-h3">{title}</b>
            <span className="text-[13.5px] text-ink-2">{body}</span>
          </li>
        ))}
      </ul>
    </Reveal>
  )
}

/* ── 10. Seller band ─────────────────────────────────────────── */

const STEPS = [
  ['Sign up with your NIC and bank', 'About 10 minutes. We call to verify.'],
  ['Add products from your phone', 'Photos, prices, stock. Bulk upload by sheet too.'],
  ['We pick up, deliver and pay you weekly', 'Every Monday, straight to your bank.'],
]

function SellerBand() {
  return (
    <Reveal aria-labelledby="seller-h" className="wrap pt-[72px] pb-20">
      <div className="relative grid items-center gap-10 overflow-hidden rounded-[26px] bg-red px-6 py-10 text-white sm:px-[52px] sm:py-12 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]">
        <div className="relative flex flex-col gap-4">
          <span className="mono-label text-white/75">For sellers</span>
          <h2 id="seller-h" className="font-display text-[clamp(38px,4.2vw,52px)] leading-[.98] font-bold tracking-[-.035em]">
            Your shop, in front of 2 million shoppers.
          </h2>
          <p className="max-w-[440px] text-[17px] text-white/85">List for free. Pay a small fee only when you sell. We handle delivery, payments and returns.</p>
          <div className="flex flex-wrap gap-2.5">
            <Link to="/seller" className={cn(buttonVariants({ size: 'lg' }), 'bg-white text-red hover:bg-paper')}>
              Open your shop
              <ArrowRight aria-hidden="true" className="size-[18px]" />
            </Link>
            <Link to="/sellers/fees" className={cn(buttonVariants({ size: 'lg' }), 'border-white/45 bg-transparent text-white hover:border-white hover:bg-white/10')}>
              See fees
            </Link>
          </div>
        </div>
        <ol className="relative flex flex-col gap-2.5">
          {STEPS.map(([title, body], i) => (
            <motion.li
              key={title}
              initial={{ opacity: 0, x: 16 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={inView}
              transition={{ duration: 0.6, ease, delay: 0.2 + i * 0.1 }}
              className="flex items-center gap-4 rounded-2xl bg-white/12 px-5 py-[18px]"
            >
              <span className="price w-11 shrink-0 text-[34px]">{i + 1}</span>
              <span className="flex flex-col">
                <b>{title}</b>
                <span className="text-[13.5px] text-white/85">{body}</span>
              </span>
            </motion.li>
          ))}
        </ol>
      </div>
    </Reveal>
  )
}

/* ── Page ────────────────────────────────────────────────────── */

export default function Home() {
  return (
    <>
      <Hero />
      <Aisles />
      <Marquee items={PROMISES} className="mt-14" />
      <Deals />
      <Fresh />
      <Shops />
      <Editorial />
      <Picked />
      <PromiseStrip />
      <SellerBand />
    </>
  )
}
