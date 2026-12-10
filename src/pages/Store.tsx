import { BadgeCheck, Check, CreditCard, MapPin, MessageSquare, Plus, RotateCcw, Search, Share2, Truck, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useMemo, useState, type ReactNode } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { Awning } from '@/components/shop/Awning'
import { CouponTicket } from '@/components/shop/CouponTicket'
import { ProductGrid } from '@/components/shop/ProductGrid'
import { ProductImage } from '@/components/shop/ProductImage'
import { Stars } from '@/components/shop/Stars'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Kicker } from '@/components/ui/kicker'
import { Reveal } from '@/components/ui/reveal'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import type { Product, Vendor } from '@/data/catalog'
import { COVER_TONE, shopContent, type ShopContent, type ShopStory } from '@/data/shops'
import { rise } from '@/lib/motion'
import { productsByVendor, vendorById } from '@/lib/selectors'
import { useWishlist } from '@/store/wishlist'
import NotFound from '@/pages/NotFound'

const n = (x: number) => x.toLocaleString('en-US')

/* ── Header: awning, cover, overlapping shop card ────────────── */

function Cover({ content, products }: { content: ShopContent; products: Product[] }) {
  if (content.cover)
    return (
      <ProductImage
        src={content.cover.image}
        alt={content.cover.alt}
        tone={COVER_TONE}
        sizes="(max-width: 1320px) 100vw, 1240px"
        priority
        zoom={false}
        className="h-[200px] rounded-[22px] md:h-[260px]"
      />
    )
  // No photo of their own: a strip of the shop's products.
  const tiles = products.slice(0, 4)
  return (
    <div className="grid h-[200px] gap-1.5 overflow-hidden rounded-[22px] md:h-[260px]" style={{ gridTemplateColumns: `repeat(${Math.max(1, tiles.length)}, minmax(0, 1fr))` }}>
      {tiles.map((p, i) => (
        <ProductImage key={p.id} src={p.image} alt={i === 0 ? p.imageAlt : ''} tone={p.tone} sizes="(max-width: 768px) 50vw, 25vw" priority zoom={false} className="size-full" />
      ))}
    </div>
  )
}

function ShopCard({ vendor: v, content }: { vendor: Vendor; content: ShopContent }) {
  const following = useWishlist((s) => s.shops.includes(v.id))
  const toggleFollow = useWishlist((s) => s.toggleFollow)
  const followers = v.followers + (following ? 1 : 0)

  const share = async () => {
    const url = window.location.href
    try {
      await navigator.clipboard.writeText(url)
      toast.success('Link copied', { description: `Share ${v.name} with a friend.` })
    } catch {
      toast('Copy this link', { description: url })
    }
  }

  return (
    <motion.div
      variants={rise}
      initial="hidden"
      animate="show"
      custom={0.1}
      className="relative mx-0 -mt-14 flex flex-wrap items-start gap-x-[22px] gap-y-4 rounded-[20px] border border-line bg-surface px-5 py-5 shadow-pop sm:mx-7 sm:-mt-[70px] sm:px-[26px] sm:py-[22px]"
    >
      <span
        aria-hidden="true"
        className="-mt-10 grid size-[76px] shrink-0 place-items-center rounded-[20px] border-4 border-surface font-display text-[28px] font-extrabold tracking-[-.03em] text-white sm:size-[92px] sm:rounded-[22px] sm:text-[32px]"
        style={{ backgroundColor: v.color }}
      >
        {v.initials}
      </span>

      <div className="flex min-w-[min(260px,100%)] flex-1 flex-col gap-1.5">
        <div className="flex flex-wrap items-center gap-2.5">
          <h1 className="text-h1">{v.name}</h1>
          {v.verified && (
            <span className="inline-flex h-6 items-center gap-1 rounded-md bg-green-soft px-2 text-xs font-semibold text-green">
              <BadgeCheck aria-hidden="true" className="size-3.5" />
              Verified seller
            </span>
          )}
          <span className="inline-flex h-6 items-center rounded-md bg-sunken px-2 text-xs font-semibold text-ink-2">Ships within {v.shipsWithinHours} h</span>
        </div>
        {v.story && <p className="max-w-[62ch] text-ink-2">{v.story}</p>}
        <ul className="mt-1 flex flex-wrap items-center gap-x-[18px] gap-y-1.5 text-sm text-ink-2">
          <li className="inline-flex items-center gap-[5px]">
            <Stars value={v.rating} size={13} />
            <b className="text-ink">{v.rating.toFixed(1)}</b> ({n(content.reviews)} reviews)
          </li>
          <li>
            <motion.b key={followers} initial={{ y: -6, opacity: 0 }} animate={{ y: 0, opacity: 1 }} className="inline-block text-ink tabular-nums">
              {n(followers)}
            </motion.b>{' '}
            followers
          </li>
          <li>
            <b className="text-ink">{n(v.sales)}</b> sales
          </li>
          {content.onTime && (
            <li>
              <b className="text-ink">{content.onTime}%</b> on-time
            </li>
          )}
          <li className="inline-flex items-center gap-[5px]">
            <MapPin aria-hidden="true" className="size-3.5" />
            {v.location}
          </li>
        </ul>
      </div>

      <div className="flex items-center gap-2">
        <Button variant={following ? 'outline' : 'ink'} aria-pressed={following} onClick={() => toggleFollow(v.id)} className="min-w-[132px]">
          {following ? <Check aria-hidden="true" className="size-4 text-green" /> : <Plus aria-hidden="true" className="size-4" />}
          {following ? 'Following' : 'Follow shop'}
        </Button>
        <Button
          variant="outline"
          onClick={() => toast(`Message ${v.name}`, { description: 'Messaging opens with accounts. The shop usually replies within 2 hours.' })}
        >
          <MessageSquare aria-hidden="true" className="size-4" />
          Message
        </Button>
        <Button variant="outline" size="icon" aria-label="Share shop" onClick={share} className="size-11">
          <Share2 aria-hidden="true" className="size-[18px]" />
        </Button>
      </div>
    </motion.div>
  )
}

/* ── Sections ────────────────────────────────────────────────── */

function Coupons({ content, vendor }: { content: ShopContent; vendor: Vendor }) {
  return (
    <section aria-label="Shop coupons" className="grid gap-3.5 md:grid-cols-2 xl:grid-cols-3">
      {content.coupons.map((c) => (
        <CouponTicket key={c.id} coupon={c} shop={vendor.name} />
      ))}
    </section>
  )
}

function Story({ story }: { story: ShopStory }) {
  return (
    <Reveal aria-labelledby="story-h" className="grid overflow-hidden rounded-[22px] border border-line bg-surface md:grid-cols-2">
      <div className="flex flex-col gap-3.5 p-6 sm:p-9">
        <Kicker>{story.kicker}</Kicker>
        <h2 id="story-h" className="font-display text-[28px] leading-[1.05] font-bold tracking-[-.03em] sm:text-[34px]">
          {story.title}
        </h2>
        <p className="leading-[1.65] text-ink-2">{story.body}</p>
        <dl className="mt-2 flex flex-wrap gap-7">
          {story.figures.map((f) => (
            <div key={f.label} className="flex flex-col-reverse">
              <dt className="text-xs text-ink-3">{f.label}</dt>
              <dd className="price text-[30px] leading-tight">{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
      {story.image && <ProductImage src={story.image} alt={story.imageAlt ?? ''} tone={COVER_TONE} sizes="(max-width: 768px) 100vw, 640px" zoom={false} className="min-h-[260px] md:min-h-[320px]" />}
    </Reveal>
  )
}

function Products({ content, products, title }: { content: ShopContent; products: Product[]; title: string }) {
  const [col, setCol] = useState<string | null>(null)
  const [q, setQ] = useState('')
  const collections = content.collections.filter((c) => c.ids.some((id) => products.some((p) => p.id === id)))
  const current = collections.find((c) => c.id === col)
  const query = q.trim().toLowerCase()
  const items = products.filter((p) => (!current || current.ids.includes(p.id)) && (!query || p.name.toLowerCase().includes(query)))
  const hints = [...new Set(products.map((p) => p.name.split(/[ ,]/)[0].toLowerCase()))].slice(0, 2)

  return (
    <Reveal aria-labelledby="shop-products-h" className="flex flex-col gap-[18px]">
      <h2 id="shop-products-h" className="sr-only">
        {title}
      </h2>
      <div className="flex flex-wrap items-center justify-between gap-3">
        {collections.length > 0 ? (
          <div role="group" aria-label="Collections" className="flex flex-wrap gap-1.5">
            <Chip selected={!current} count={products.length} onClick={() => setCol(null)}>
              All
            </Chip>
            {collections.map((c) => (
              <Chip key={c.id} selected={c.id === col} count={c.ids.filter((id) => products.some((p) => p.id === id)).length} onClick={() => setCol(c.id === col ? null : c.id)}>
                {c.label}
              </Chip>
            ))}
          </div>
        ) : (
          <p className="text-sm text-ink-2">
            <b className="text-ink">{products.length} products</b> from this shop
          </p>
        )}
        <label className="flex h-10 w-full items-center gap-2 rounded-[10px] border-[1.5px] border-line-2 bg-surface px-3 focus-within:border-ink sm:w-[280px]">
          <Search aria-hidden="true" className="size-4 shrink-0 text-ink-3" />
          <input
            type="search"
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search in this shop"
            aria-label="Search in this shop"
            className="min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-ink-4 [&::-webkit-search-cancel-button]:hidden"
          />
          {q && (
            <button type="button" aria-label="Clear search" onClick={() => setQ('')} className="grid size-6 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink">
              <X aria-hidden="true" className="size-3.5" />
            </button>
          )}
        </label>
      </div>
      <p aria-live="polite" className="sr-only">
        {items.length} {items.length === 1 ? 'product' : 'products'} shown
      </p>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-2xl border-[1.5px] border-dashed border-line-2 px-6 py-12 text-center">
          <b className="text-h3">{query ? `No products match “${q.trim()}”` : 'Nothing in this collection yet'}</b>
          <span className="text-sm text-ink-2">
            Try{' '}
            {hints.map((h, i) => (
              <span key={h}>
                {i > 0 && ' or '}
                <button type="button" onClick={() => setQ(h)} className="cursor-pointer font-semibold text-ink underline underline-offset-2">
                  “{h}”
                </button>
              </span>
            ))}
            .
          </span>
          <Button variant="outline" size="sm" className="mt-2" onClick={() => (setQ(''), setCol(null))}>
            Show everything
          </Button>
        </div>
      ) : (
        <ProductGrid items={items} className="gap-y-[26px] md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" />
      )}
    </Reveal>
  )
}

function Quotes({ content, onAll }: { content: ShopContent; onAll?: () => void }) {
  return (
    <div className="flex flex-col gap-3.5">
      <div className="flex items-center justify-between gap-3">
        <h2 className="text-h1">What customers say</h2>
        {onAll && (
          <Button variant="ghost" size="sm" onClick={onAll}>
            All {n(content.reviews)}
          </Button>
        )}
      </div>
      <div className="grid gap-3 md:grid-cols-3">
        {content.quotes.map((qt) => (
          <figure key={qt.by} className="flex flex-col gap-2.5 rounded-2xl border border-line bg-surface p-[18px]">
            <Stars value={qt.stars} size={13} />
            <blockquote className="flex-1 text-sm leading-[1.6]">{qt.body}</blockquote>
            <figcaption className="text-xs text-ink-3">{qt.by}</figcaption>
          </figure>
        ))}
      </div>
    </div>
  )
}

function Policies({ content }: { content: ShopContent }) {
  const rows = [
    { icon: Truck, title: 'Shipping', body: content.policies.shipping },
    { icon: RotateCcw, title: 'Returns', body: content.policies.returns },
    { icon: CreditCard, title: 'Payment', body: content.policies.payment },
  ]
  return (
    <ul aria-label="Shop policies" className="self-start rounded-2xl border border-line bg-surface px-5 py-2">
      {rows.map(({ icon: Icon, title, body }) => (
        <li key={title} className="flex items-start gap-3 border-b border-line py-3 last:border-0">
          <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
          <div className="flex flex-col">
            <b className="text-sm">{title}</b>
            <span className="text-xs leading-normal text-ink-3">{body}</span>
          </div>
        </li>
      ))}
    </ul>
  )
}

function ReviewSummary({ vendor: v, content }: { vendor: Vendor; content: ShopContent }) {
  return (
    <div className="flex flex-wrap items-center gap-5 rounded-2xl border border-line bg-surface p-6">
      <span className="price text-[56px] leading-none">{v.rating.toFixed(1)}</span>
      <div className="flex flex-col gap-1">
        <Stars value={v.rating} size={18} />
        <span className="text-sm text-ink-2">
          From {n(content.reviews)} reviews across {n(v.sales)} orders
        </span>
      </div>
    </div>
  )
}

/* ── Page ────────────────────────────────────────────────────── */

type Tab = 'home' | 'products' | 'offers' | 'about' | 'reviews'
const TABS: Tab[] = ['home', 'products', 'offers', 'about', 'reviews']

function StoreView({ vendor: v }: { vendor: Vendor }) {
  const content = useMemo(() => shopContent(v), [v])
  const products = useMemo(() => productsByVendor(v.id), [v.id])
  const onSale = products.filter((p) => p.was && p.was > p.price)
  const [params, setParams] = useSearchParams()
  const raw = params.get('tab') as Tab | null
  const tab: Tab = raw && TABS.includes(raw) ? raw : 'home'
  const setTab = (t: string) =>
    setParams(
      (p) => {
        if (t === 'home') p.delete('tab')
        else p.set('tab', t)
        return p
      },
      { replace: true, preventScrollReset: true },
    )

  const labels: Record<Tab, ReactNode> = {
    home: 'Shop home',
    products: `All products (${products.length})`,
    offers: `Offers (${content.coupons.length + onSale.length})`,
    about: 'About',
    reviews: `Reviews (${n(content.reviews)})`,
  }

  const quotesAndPolicies = (
    <Reveal className="grid gap-7 lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      <Quotes content={content} onAll={() => setTab('reviews')} />
      <Policies content={content} />
    </Reveal>
  )

  return (
    <>
      <Awning color={v.color} band={22} />
      <div className="wrap pt-2.5">
        <motion.div variants={rise} initial="hidden" animate="show">
          <Cover content={content} products={products} />
        </motion.div>
        <ShopCard vendor={v} content={content} />
      </div>

      <Tabs value={tab} onValueChange={setTab} className="mt-[26px] gap-0">
        <nav aria-label="Shop sections" className="wrap">
          <TabsList variant="line" className="w-full justify-start gap-1 overflow-x-auto">
            {TABS.map((t) => (
              <TabsTrigger key={t} value={t} className="px-4 text-[15px]">
                {labels[t]}
              </TabsTrigger>
            ))}
          </TabsList>
        </nav>

        <div className="wrap pb-20">
          <TabsContent value="home" className="flex flex-col gap-[30px] pt-[26px]">
            <Coupons content={content} vendor={v} />
            {content.story && <Story story={content.story} />}
            <div className="pt-2.5">
              <Products content={content} products={products} title={`Products from ${v.name}`} />
            </div>
            <div className="pt-4">{quotesAndPolicies}</div>
          </TabsContent>

          <TabsContent value="products" className="pt-[26px]">
            <Products content={content} products={products} title={`All products from ${v.name}`} />
          </TabsContent>

          <TabsContent value="offers" className="flex flex-col gap-[30px] pt-[26px]">
            <Coupons content={content} vendor={v} />
            {onSale.length > 0 ? (
              <Products content={{ ...content, collections: [] }} products={onSale} title="On sale" />
            ) : (
              <p className="text-ink-2">No products on sale right now. The coupons above work on everything in the shop.</p>
            )}
          </TabsContent>

          <TabsContent value="about" className="grid gap-7 pt-[26px] lg:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
            {content.story ? (
              <Story story={content.story} />
            ) : (
              <div className="flex flex-col gap-3 rounded-[22px] border border-line bg-surface p-6 sm:p-9">
                <Kicker>About the shop</Kicker>
                <h2 className="text-h1">{v.name}</h2>
                <p className="leading-[1.65] text-ink-2">
                  {v.name} packs every order in {v.location} and sends it to our Colombo hub within {v.shipsWithinHours} hours, where it joins the rest of your box.
                </p>
              </div>
            )}
            <Policies content={content} />
          </TabsContent>

          <TabsContent value="reviews" className="flex flex-col gap-6 pt-[26px]">
            <ReviewSummary vendor={v} content={content} />
            <Quotes content={content} />
          </TabsContent>
        </div>
      </Tabs>
    </>
  )
}

export default function Store() {
  const { id = '' } = useParams()
  const vendor = vendorById(id)
  if (!vendor) return <NotFound title="We couldn’t find that shop." body="It may have closed, or the link has a typo." />
  return <StoreView key={vendor.id} vendor={vendor} />
}
