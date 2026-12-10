import { ChevronDown, Heart, MapPin, Menu, Search, ShoppingBag, User, Zap } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useEffect, useId, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { toast } from 'sonner'

import { ProductImage } from '@/components/shop/ProductImage'
import { DropdownMenu, DropdownMenuContent, DropdownMenuRadioGroup, DropdownMenuRadioItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { DELIVERY, SHOPPER } from '@/data/catalog'
import { NAV_AISLES, SEARCH_AISLES } from '@/data/nav'
import { bump } from '@/lib/motion'
import { productById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useCart, useCartCount } from '@/store/cart'
import { useWishlist } from '@/store/wishlist'

import { Logo } from './Logo'
import { MegaMenu } from './MegaMenu'
import { MobileNav } from './MobileNav'
import { useGoToDeals } from './useGoToDeals'

const firstName = SHOPPER.name.split(' ')[0]

/* ── Black strip ─────────────────────────────────────────────── */

const LANGS = ['English', 'සිංහල', 'தமிழ்'] as const

function Strip() {
  const [lang, setLang] = useState<string>('English')
  const link = 'rounded-sm transition-colors hover:text-white'
  return (
    <div className="hidden bg-ink text-[12.5px] text-night-strip lg:block">
      <div className="wrap flex h-9 items-center gap-[22px]">
        <button
          type="button"
          onClick={() => toast('Delivering to Colombo 05', { description: 'Other delivery areas arrive with accounts.' })}
          className={cn(link, 'inline-flex cursor-pointer items-center gap-1.5')}
        >
          <MapPin aria-hidden="true" className="size-3.5" />
          Deliver to <b className="text-white">Colombo 05</b>
          <ChevronDown aria-hidden="true" className="size-3" />
        </button>
        <span className="text-night-muted">
          Pola Fresh: order by {DELIVERY.freshCutoff}, at your door by 7 pm
        </span>
        <span className="grow" />
        <Link to="/seller" className={link}>
          Sell on Pola
        </Link>
        <Link to="/orders" className={link}>
          Track an order
        </Link>
        <Link to="/help" className={link}>
          Help
        </Link>
        <DropdownMenu>
          <DropdownMenuTrigger className={cn(link, 'inline-flex cursor-pointer items-center gap-1')} aria-label={`Language: ${lang}`}>
            {lang}
            <ChevronDown aria-hidden="true" className="size-3" />
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuRadioGroup
              value={lang}
              onValueChange={(v) => {
                setLang(v)
                if (v !== 'English') toast(`${v} is coming soon`, { description: 'The demo is in English for now.' })
              }}
            >
              {LANGS.map((l) => (
                <DropdownMenuRadioItem key={l} value={l}>
                  {l}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </div>
  )
}

/* ── Search ──────────────────────────────────────────────────── */

export function SearchBar({ className }: { className?: string }) {
  const navigate = useNavigate()
  const { pathname } = useLocation()
  const [params] = useSearchParams()
  const onSearch = pathname === '/search'
  const q = onSearch ? (params.get('q') ?? '') : ''
  const aisle = onSearch ? (params.get('aisle') ?? '') : ''

  return (
    <form
      role="search"
      // Re-mount when the URL query changes so the fields show it.
      key={`${q}|${aisle}`}
      onSubmit={(e) => {
        e.preventDefault()
        const data = new FormData(e.currentTarget)
        const next = new URLSearchParams({ q: String(data.get('q') ?? '').trim() })
        const a = String(data.get('aisle') ?? '')
        if (a) next.set('aisle', a)
        navigate(`/search?${next}`)
      }}
      className={cn(
        'flex h-12 min-w-0 flex-1 items-center overflow-hidden rounded-[12px] border-[1.5px] border-ink bg-surface transition-shadow focus-within:ring-[3px] focus-within:ring-ink/8',
        className,
      )}
    >
      <span className="relative hidden h-full shrink-0 sm:block">
        <select
          name="aisle"
          defaultValue={aisle}
          aria-label="Search in"
          className="h-full cursor-pointer appearance-none border-r border-line bg-sunken pr-8 pl-3 text-[13.5px] font-semibold text-ink-2 outline-none focus-visible:bg-hover"
        >
          {SEARCH_AISLES.map((a) => (
            <option key={a.id} value={a.id}>
              {a.label}
            </option>
          ))}
        </select>
        <ChevronDown aria-hidden="true" className="pointer-events-none absolute top-1/2 right-2.5 size-3.5 -translate-y-1/2 text-ink-3" />
      </span>
      <input
        type="search"
        name="q"
        defaultValue={q}
        placeholder="Search 180,000 products and 1,200 shops"
        aria-label="Search products and shops"
        className="h-full min-w-0 flex-1 bg-transparent px-3.5 text-[15px] outline-none placeholder:text-ink-4"
      />
      <button type="submit" aria-label="Search" className="grid h-full w-12 shrink-0 cursor-pointer place-items-center bg-ink text-white transition-colors hover:bg-ink/88 sm:w-14 focus-visible:-outline-offset-4 focus-visible:outline-white">
        <Search aria-hidden="true" className="size-5" />
      </button>
    </form>
  )
}

/* ── Header actions ──────────────────────────────────────────── */

const hact = 'relative flex h-11 shrink-0 cursor-pointer items-center gap-1.5 rounded-lg px-2.5 text-[13.5px] font-semibold whitespace-nowrap transition-colors hover:bg-sunken data-[state=open]:bg-sunken'

export function CartAction({ className }: { className?: string }) {
  const count = useCartCount()
  const bumps = useCart((s) => s.bump)
  return (
    <Link to="/cart" className={cn(hact, className)} aria-label={`Cart, ${count} ${count === 1 ? 'item' : 'items'}`}>
      <ShoppingBag aria-hidden="true" className="size-[22px]" />
      {count > 0 && (
        <motion.span
          key={bumps}
          animate={bumps > 0 ? { scale: bump.scale } : undefined}
          transition={bump.transition}
          aria-hidden="true"
          className="absolute top-1 left-6 grid h-[19px] min-w-[19px] place-items-center rounded-[10px] border-2 border-surface bg-red px-[5px] text-[11px] leading-none font-bold text-white tabular-nums"
        >
          {count}
        </motion.span>
      )}
      <span className="hidden sm:inline">Cart</span>
    </Link>
  )
}

function SavedAction() {
  const ids = useWishlist((s) => s.products)
  const items = ids.map(productById).filter((p) => p !== undefined)
  return (
    <Popover>
      <PopoverTrigger className={hact} aria-label={`Saved, ${items.length} ${items.length === 1 ? 'item' : 'items'}`}>
        <Heart aria-hidden="true" className={cn('size-[22px]', items.length > 0 && 'fill-red text-red')} />
        <span>Saved</span>
      </PopoverTrigger>
      <PopoverContent align="end" className="w-80 p-0">
        <div className="flex items-center justify-between border-b border-line px-4 py-3">
          <b className="text-[13.5px]">Saved items</b>
          <span className="mono-label text-ink-3">{items.length}</span>
        </div>
        {items.length === 0 ? (
          <p className="px-4 py-5 text-[13.5px] text-ink-3">Tap the heart on any product to keep it here.</p>
        ) : (
          <ul className="max-h-80 overflow-y-auto p-1.5">
            {items.map((p) => (
              <li key={p.id}>
                <Link to={`/p/${p.slug}`} className="flex items-center gap-3 rounded-lg p-2 transition-colors hover:bg-sunken">
                  <ProductImage src={p.image} alt="" tone={p.tone} sizes="44px" zoom={false} className="size-11 shrink-0 rounded-md" />
                  <span className="min-w-0 flex-1 truncate text-[13.5px] font-semibold">{p.name}</span>
                  <span className="price text-sm">{formatRs(p.price)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </PopoverContent>
    </Popover>
  )
}

/* ── Header ──────────────────────────────────────────────────── */

interface SiteHeaderProps {
  /** Open the mega menu on first render (used by /kit). */
  defaultMegaOpen?: boolean
}

export function SiteHeader({ defaultMegaOpen = false }: SiteHeaderProps) {
  const [megaOpen, setMegaOpen] = useState(defaultMegaOpen)
  const headerRef = useRef<HTMLElement>(null)
  const megaBtn = useRef<HTMLButtonElement>(null)
  const megaId = useId()
  const goToDeals = useGoToDeals()

  // Close on Escape (focus back on the button) and on a click outside the header.
  useEffect(() => {
    if (!megaOpen) return
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaOpen(false)
        megaBtn.current?.focus()
      }
    }
    const onDown = (e: PointerEvent) => {
      if (headerRef.current && !headerRef.current.contains(e.target as Node)) setMegaOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onDown)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onDown)
    }
  }, [megaOpen])

  const navItem = 'inline-flex h-[34px] shrink-0 items-center gap-1.5 rounded-md px-[11px] text-[13.5px] font-semibold whitespace-nowrap transition-colors'

  return (
    <>
      <Strip />
      <header ref={headerRef} className="relative z-20 border-b border-line bg-surface">
        <div className="wrap flex flex-wrap items-center gap-x-2 gap-y-2.5 py-3 sm:flex-nowrap lg:h-[76px] lg:gap-[18px] lg:py-0">
          <Logo className="mr-auto sm:mr-0" />
          <SearchBar className="order-last basis-full sm:order-none sm:basis-auto lg:ml-3.5" />
          <Link to="/orders" className={cn(hact, 'hidden lg:flex')}>
            <User aria-hidden="true" className="size-[22px]" />
            <span className="flex flex-col text-left leading-[1.15]">
              <span className="text-xs font-medium text-ink-3">Hello, {firstName}</span>
              Account
            </span>
          </Link>
          <span className="hidden lg:contents">
            <SavedAction />
          </span>
          <CartAction />
          <MobileNav className="lg:hidden" />
        </div>

        <nav aria-label="Aisles" className="wrap hidden h-12 items-center gap-0.5 border-t border-line lg:flex">
          <button
            ref={megaBtn}
            type="button"
            aria-expanded={megaOpen}
            aria-controls={megaOpen ? megaId : undefined}
            onClick={() => setMegaOpen((o) => !o)}
            className={cn(navItem, 'mr-1.5 cursor-pointer', megaOpen ? 'bg-ink text-white' : 'text-ink-2 hover:bg-sunken hover:text-ink')}
          >
            <Menu aria-hidden="true" className="size-4" />
            All aisles
          </button>
          {NAV_AISLES.map((a, i) => (
            <NavLink
              key={a.id}
              to={`/aisle/${a.id}`}
              // The last two links only fit from 1280px.
              className={({ isActive }) => cn(navItem, i >= 7 && 'hidden xl:inline-flex', isActive ? 'bg-ink text-white' : 'text-ink-2 hover:bg-sunken hover:text-ink')}
            >
              {a.label}
            </NavLink>
          ))}
          <span className="grow" />
          <a href="/#deals" onClick={goToDeals} className={cn(navItem, 'text-red hover:bg-red-soft')}>
            <Zap aria-hidden="true" className="size-4" />
            Deals of the day
          </a>
        </nav>

        <AnimatePresence>{megaOpen && <MegaMenu id={megaId} onNavigate={() => setMegaOpen(false)} />}</AnimatePresence>
      </header>
    </>
  )
}
