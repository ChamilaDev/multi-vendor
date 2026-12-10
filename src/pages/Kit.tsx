import { ArrowRight, Plus, RotateCcw, Trash2 } from 'lucide-react'
import { useState, type ReactNode } from 'react'

import { CheckoutHeader } from '@/components/layout/CheckoutHeader'
import { SellerSidebar } from '@/components/layout/SellerSidebar'
import { SiteHeader } from '@/components/layout/SiteHeader'
import { AddToCartButton, QtyStepper } from '@/components/shop/AddToCartButton'
import { Price } from '@/components/shop/Price'
import { ProductCard } from '@/components/shop/ProductCard'
import { ProductImage } from '@/components/shop/ProductImage'
import { RatingInline, Stars } from '@/components/shop/Stars'
import { VendorBadge } from '@/components/shop/VendorBadge'
import { WishButton } from '@/components/shop/WishButton'
import { Button } from '@/components/ui/button'
import { Chip } from '@/components/ui/chip'
import { Segmented } from '@/components/ui/segmented'
import { DEALS, DEMO_CART, TONES } from '@/data/catalog'
import { cartGroups, cartTotals, productById } from '@/lib/selectors'
import { formatRs } from '@/lib/utils'
import { useCart } from '@/store/cart'

function Section({ id, kicker, title, note, children }: { id: string; kicker: string; title: string; note?: ReactNode; children: ReactNode }) {
  return (
    <section id={id} aria-labelledby={`${id}-h`} className="wrap pt-14">
      <div className="mb-5 flex flex-col gap-1.5">
        <span className="mono-label flex items-center gap-2 text-ink-3 before:h-[1.5px] before:w-[18px] before:bg-current">{kicker}</span>
        <h2 id={`${id}-h`} className="text-h1">
          {title}
        </h2>
        {note && <p className="max-w-2xl text-[13.5px] text-ink-3">{note}</p>}
      </div>
      {children}
    </section>
  )
}

function Swatch({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex flex-col gap-2">
      <span className="mono-label text-ink-4">{label}</span>
      <div className="flex flex-wrap items-center gap-3">{children}</div>
    </div>
  )
}

const pick = (...ids: string[]) => ids.map((id) => productById(id)!).filter(Boolean)

export default function Kit() {
  const lines = useCart((s) => s.lines)
  const coupon = useCart((s) => s.coupon)
  const add = useCart((s) => s.add)
  const reset = useCart((s) => s.reset)
  const setSelected = useCart((s) => s.setSelected)
  const applyCoupon = useCart((s) => s.applyCoupon)
  const removeCoupon = useCart((s) => s.removeCoupon)

  const [chip, setChip] = useState('all')
  const [range, setRange] = useState<'7d' | '30d' | '90d'>('7d')
  const [qty, setQty] = useState(1)

  const live = cartTotals(lines, coupon)
  const demo = cartTotals(DEMO_CART)
  const groups = cartGroups(lines)

  return (
    <div className="pb-20">
      <div className="wrap pt-10">
        <span className="mono-label text-ink-3">/kit · shared pieces</span>
        <h1 className="text-d2 mt-2">Pola component kit</h1>
        <p className="mt-2 max-w-2xl text-ink-2">
          The real header is at the top of this page and the real footer at the bottom. Everything here reads and writes the same persisted stores as the rest of the site.
        </p>
        <nav aria-label="Kit sections" className="mt-4 flex flex-wrap gap-2">
          {[
            ['cards', 'Product cards'],
            ['buttons', 'Buttons & controls'],
            ['cart', 'Cart store'],
            ['headers', 'Header states'],
            ['shells', 'Checkout & seller'],
          ].map(([id, label]) => (
            <a key={id} href={`#${id}`} className="inline-flex h-[34px] items-center rounded-full border-[1.5px] border-line-2 bg-surface px-3.5 text-[13px] font-semibold hover:border-ink">
              {label}
            </a>
          ))}
        </nav>
      </div>

      <Section
        id="cards"
        kicker="ProductCard"
        title="Product cards"
        note="Same card everywhere. Rice cooker has no photo file, so it falls back to its tone. Add one and the header badge bumps; the button becomes the green stepper."
      >
        <div className="grid grid-cols-2 gap-x-[18px] gap-y-5 md:grid-cols-3 lg:grid-cols-5">
          {pick('curry', 'onion', 'shirt', 'serum', 'kingcoco', 'tea', 'lamp', 'cooker', 'buds', 'stacker').map((p, i) => (
            <ProductCard key={p.id} product={p} priority={i < 5} />
          ))}
        </div>
        <h3 className="text-h3 mt-10 mb-4">Deals of the day variant</h3>
        <div className="grid grid-cols-2 gap-[18px] md:grid-cols-3 lg:grid-cols-5">
          {DEALS.map((d) => {
            const p = productById(d.productId)
            return p ? <ProductCard key={p.id} product={p} deal={d} /> : null
          })}
        </div>
      </Section>

      <Section id="buttons" kicker="ui + shop" title="Buttons & controls">
        <div className="grid gap-8 rounded-2xl border border-line bg-surface p-6 lg:grid-cols-2">
          <Swatch label="Button · variants">
            <Button>Start shopping</Button>
            <Button variant="red">Place order</Button>
            <Button variant="green">Added</Button>
            <Button variant="outline">Open a shop</Button>
            <Button variant="ghost">
              All 312 deals <ArrowRight aria-hidden="true" />
            </Button>
            <Button disabled>Disabled</Button>
          </Swatch>
          <Swatch label="Button · sizes">
            <Button size="sm">Small 34</Button>
            <Button>Default 44</Button>
            <Button size="lg">Large 54</Button>
            <Button size="icon" variant="outline" aria-label="Add">
              <Plus aria-hidden="true" />
            </Button>
          </Swatch>
          <Swatch label="AddToCartButton · not in cart → in cart">
            <AddToCartButton productId="soap" name="Sandalwood bar soap" />
            <AddToCartButton productId="curry" name="Roasted curry powder" />
          </Swatch>
          <Swatch label="QtyStepper · big (product page)">
            <QtyStepper big qty={qty} label="Handloom linen shirt" onDec={() => setQty((q) => Math.max(1, q - 1))} onInc={() => setQty((q) => q + 1)} />
          </Swatch>
          <Swatch label="WishButton · VendorBadge · Stars · Price">
            <span className="rounded-full bg-sunken p-2">
              <WishButton productId="sheets" name="Cotton bedsheet set" />
            </span>
            <VendorBadge vendorId="spice" link />
            <VendorBadge vendorId="lotus" />
            <Stars value={4.6} />
            <RatingInline unit="250 g" rating={4.9} reviews={1702} />
            <Price price={6900} was={8500} />
            <Price price={6900} was={8500} size={28} inline />
          </Swatch>
          <Swatch label="Chip · Segmented">
            {['all', 'vegetables', 'fruit'].map((c) => (
              <Chip key={c} selected={chip === c} count={c === 'all' ? 8 : 3} onClick={() => setChip(c)}>
                {c === 'all' ? 'All fresh' : c[0].toUpperCase() + c.slice(1)}
              </Chip>
            ))}
            <Segmented
              aria-label="Range"
              value={range}
              onValueChange={setRange}
              options={[
                { value: '7d', label: '7 days' },
                { value: '30d', label: '30 days' },
                { value: '90d', label: '90 days' },
              ]}
            />
          </Swatch>
          <Swatch label="ProductImage · loaded / missing file / no src">
            <ProductImage src="/images/products/tea.jpg" alt="Loose leaf ceylon tea" tone={TONES.grocery} className="size-28 rounded-xl" />
            <ProductImage src="/images/products/diapers.jpg" alt="Diaper pack" tone={TONES.baby} className="size-28 rounded-xl" />
            <ProductImage alt="" tone={TONES.beauty} className="size-28 rounded-xl" />
          </Swatch>
        </div>
      </Section>

      <Section
        id="cart"
        kicker="store/cart · lib/selectors"
        title="Cart store"
        note={
          <>
            DEMO_CART checks out at <b className="text-ink">{formatRs(demo.total)}</b> with {demo.delivery === 0 ? 'free delivery' : `${formatRs(demo.delivery)} delivery`} ({demo.items} items from {demo.shops} shops).
          </>
        }
      >
        <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_360px]">
          <div className="overflow-x-auto rounded-2xl border border-line bg-surface">
            <table className="w-full text-[13.5px]">
              <caption className="sr-only">Current cart grouped by shop</caption>
              <thead className="bg-sunken text-left text-ink-3">
                <tr>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Shop / item</th>
                  <th scope="col" className="px-4 py-2.5 font-semibold">Qty</th>
                  <th scope="col" className="px-4 py-2.5 text-right font-semibold">Line</th>
                </tr>
              </thead>
              {groups.map((g) => (
                <tbody key={g.vendor.id} className="border-t border-line">
                  <tr>
                    <th scope="rowgroup" colSpan={3} className="px-4 pt-3 pb-1 text-left font-semibold">
                      <span className="inline-flex items-center gap-2">
                        <VendorBadge vendorId={g.vendor.id} className="text-[13.5px] text-ink" />
                        {g.fresh ? (
                          <span className="inline-flex h-[22px] items-center rounded-sm bg-green-soft px-[7px] text-[11.5px] font-bold text-green">Pola Fresh · tonight</span>
                        ) : (
                          <span className="inline-flex h-[22px] items-center rounded-sm bg-sunken px-[7px] text-[11.5px] font-bold text-ink-2">Box · Friday</span>
                        )}
                      </span>
                    </th>
                  </tr>
                  {g.lines.map(({ line, product, lineTotal }) => (
                    <tr key={product.id + (line.variant ?? '')} className={line.selected ? '' : 'text-ink-4'}>
                      <th scope="row" className="px-4 py-1.5 text-left font-normal">
                        {product.name}
                        {line.variant && <span className="text-ink-3"> · {line.variant}</span>}
                      </th>
                      <td className="px-4 py-1.5 tabular-nums">{line.qty}</td>
                      <td className="px-4 py-1.5 text-right tabular-nums">{formatRs(lineTotal)}</td>
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
            {groups.length === 0 && <p className="px-4 py-6 text-ink-3">The cart is empty.</p>}
          </div>

          <div className="flex flex-col gap-4 rounded-2xl border border-line bg-surface p-5">
            <dl className="grid grid-cols-[1fr_auto] gap-y-1.5 text-[13.5px]">
              <dt className="text-ink-2">Subtotal ({live.items} items)</dt>
              <dd className="text-right tabular-nums">{formatRs(live.subtotal)}</dd>
              <dt className="text-ink-2">Delivery</dt>
              <dd className="text-right tabular-nums">{live.delivery === 0 ? <span className="font-semibold text-green">Free</span> : formatRs(live.delivery)}</dd>
              {live.discount > 0 && (
                <>
                  <dt className="text-ink-2">Coupon {coupon}</dt>
                  <dd className="text-right text-green tabular-nums">−{formatRs(live.discount)}</dd>
                </>
              )}
              <dt className="mt-2 border-t border-dashed border-line-2 pt-2 font-semibold">Total</dt>
              <dd className="price mt-2 border-t border-dashed border-line-2 pt-2 text-right text-xl">{formatRs(live.total)}</dd>
            </dl>
            {live.toFreeDelivery > 0 && live.subtotal > 0 && <p className="text-xs text-ink-3">Add {formatRs(live.toFreeDelivery)} more for free delivery.</p>}
            <div className="flex flex-wrap gap-2">
              <Button size="sm" variant="outline" onClick={() => add('curry')}>
                <Plus aria-hidden="true" /> Curry powder
              </Button>
              {coupon ? (
                <Button size="sm" variant="outline" onClick={removeCoupon}>
                  Remove POLA300
                </Button>
              ) : (
                <Button size="sm" variant="outline" onClick={() => applyCoupon('pola300')}>
                  Apply POLA300
                </Button>
              )}
              <Button size="sm" variant="outline" onClick={() => setSelected(false)}>
                <Trash2 aria-hidden="true" /> Deselect all
              </Button>
              <Button size="sm" variant="ghost" onClick={reset}>
                <RotateCcw aria-hidden="true" /> Reset demo cart
              </Button>
            </div>
          </div>
        </div>
      </Section>

      <Section
        id="headers"
        kicker="SiteHeader · MegaMenu · MobileNav"
        title="Header states"
        note="Desktop with the “All aisles” mega menu open (hover an aisle; Escape or a click outside closes it), and the 390px header in a frame with the menu Sheet behind the ☰ button."
      >
        <div className="relative isolate h-[520px] overflow-hidden rounded-2xl border border-line bg-paper">
          <SiteHeader defaultMegaOpen />
        </div>
        <div className="mt-6 flex flex-wrap items-start gap-6">
          <iframe src="/" title="Home page at 390px wide" width={390} height={640} loading="lazy" className="shrink-0 rounded-2xl border border-line bg-paper shadow-pop" />
          <iframe src="/cart" title="Cart page at 768px wide" width={768} height={640} loading="lazy" className="hidden shrink-0 rounded-2xl border border-line bg-paper xl:block" />
        </div>
      </Section>

      <Section id="shells" kicker="CheckoutHeader · SellerSidebar" title="Checkout & seller shells">
        <div className="flex flex-col gap-4 overflow-hidden rounded-2xl border border-line">
          <CheckoutHeader step={1} />
          <CheckoutHeader step={2} />
          <CheckoutHeader step={3} />
        </div>
        <div className="mt-6 flex flex-wrap gap-6">
          <SellerSidebar className="static block h-[780px] rounded-2xl" />
          <div className="flex min-w-[260px] flex-1 flex-col gap-2 text-[13.5px] text-ink-3">
            <p>
              The sidebar is a fixed 260px column from 1024px. Below that the seller centre shows a black top bar with a menu Sheet holding the same content.
            </p>
          </div>
        </div>
      </Section>
    </div>
  )
}
