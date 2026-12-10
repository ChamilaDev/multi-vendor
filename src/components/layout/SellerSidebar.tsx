import {
  ArrowUpRight,
  ChevronDown,
  House,
  Menu,
  MessageSquare,
  Package,
  Percent,
  Settings,
  Star,
  Store,
  Tag,
  Wallet,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import { useState, type ReactNode } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { toast } from 'sonner'

import { Sheet, SheetContent, SheetDescription, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { SELLER, TONES } from '@/data/catalog'
import { vendorById } from '@/lib/selectors'
import { cn, initials } from '@/lib/utils'
import { useToShip } from '@/store/seller'

import { LogoMark } from './Logo'

const shop = vendorById(SELLER.vendorId)!

type Badge = { text: string; tone: 'red' | 'muted' | 'amber' }

interface NavItem {
  label: string
  icon: LucideIcon
  /** Route (with optional #section); omitted = not in the demo yet (shows a toast). */
  to?: string
  badge?: Badge
  /** Highlight when the path starts with this. */
  match?: (path: string, hash: string) => boolean
}

const NAV: NavItem[] = [
  { label: 'Dashboard', icon: House, to: '/seller', match: (p, h) => p === '/seller' && !h },
  { label: 'Orders', icon: Package, to: '/seller#orders', badge: { text: String(SELLER.toShip), tone: 'red' }, match: (p, h) => p === '/seller' && h === '#orders' },
  { label: 'Products', icon: Tag, to: '/seller/products/new', badge: { text: '64', tone: 'muted' }, match: (p) => p.startsWith('/seller/products') },
  { label: 'Inventory', icon: Warehouse, to: '/seller#low-stock', badge: { text: `${SELLER.lowStock.length} low`, tone: 'amber' }, match: (p, h) => p === '/seller' && h === '#low-stock' },
  { label: 'Promotions', icon: Percent },
  { label: 'Payouts', icon: Wallet, to: '/seller#payout', match: (p, h) => p === '/seller' && h === '#payout' },
  { label: 'Reviews', icon: Star, to: '/seller#reviews', badge: { text: '3 new', tone: 'muted' }, match: (p, h) => p === '/seller' && h === '#reviews' },
  { label: 'Messages', icon: MessageSquare, badge: { text: '3', tone: 'red' } },
  { label: 'Shop settings', icon: Settings },
]

function BadgeTag({ badge }: { badge: Badge }) {
  if (badge.tone === 'muted') return <span className="ml-auto text-xs font-normal text-night-muted">{badge.text}</span>
  return (
    <span
      className={cn(
        'ml-auto inline-flex h-[22px] items-center rounded-sm px-[7px] text-[11.5px] font-bold',
        badge.tone === 'red' ? 'bg-red text-white' : 'bg-night-amber-bg text-night-amber',
      )}
    >
      {badge.text}
    </span>
  )
}

function SidebarBody({ onNavigate }: { onNavigate?: () => void }) {
  const { pathname, hash } = useLocation()
  const toShip = useToShip()
  const row = 'flex h-10 w-full items-center gap-3 rounded-lg px-3 text-[13.5px] font-semibold transition-colors'

  const item = (n: NavItem): ReactNode => {
    const on = n.match?.(pathname, hash) ?? false
    const body = (
      <>
        <n.icon aria-hidden="true" className={cn('size-[18px]', n.icon === Star && 'fill-current stroke-0')} />
        {n.label}
        {/* The Orders count follows "Mark packed" on the dashboard. */}
        {n.label === 'Orders' ? toShip > 0 && <BadgeTag badge={{ text: String(toShip), tone: 'red' }} /> : n.badge && <BadgeTag badge={n.badge} />}
      </>
    )
    const cls = cn(row, on ? 'bg-surface text-ink' : 'text-night-text hover:bg-night-2 hover:text-white')
    return (
      <li key={n.label}>
        {n.to ? (
          <Link to={n.to} aria-current={on ? 'page' : undefined} onClick={onNavigate} className={cls}>
            {body}
          </Link>
        ) : (
          <button type="button" className={cn(cls, 'cursor-pointer')} onClick={() => toast(`${n.label} is not part of the demo yet`)}>
            {body}
          </button>
        )}
      </li>
    )
  }

  return (
    <div className="flex min-h-full flex-col gap-1 px-3.5 py-[18px]">
      <Link to="/" aria-label="Pola home" onClick={onNavigate} className="inline-flex items-center gap-[9px] self-start rounded-lg px-2 pt-1 pb-3.5 font-display text-2xl font-extrabold tracking-[-0.04em] text-white">
        <LogoMark size={30} dark />
        pola
        <span className="mono-label ml-0.5 text-[10px] font-normal text-night-muted">seller</span>
      </Link>

      <button
        type="button"
        onClick={() => toast('You run one shop', { description: 'Add a second shop from Shop settings.' })}
        className="mb-2.5 flex cursor-pointer items-center gap-2.5 rounded-xl bg-night-2 p-2.5 text-left text-white"
      >
        <span className="grid size-[34px] shrink-0 place-items-center rounded-[9px] text-xs font-extrabold" style={{ backgroundColor: shop.color }} aria-hidden="true">
          {shop.initials}
        </span>
        <span className="flex min-w-0 flex-1 flex-col">
          <b className="truncate text-[13.5px]">{shop.name}</b>
          <span className="text-xs text-night-muted">Shop open</span>
        </span>
        <ChevronDown aria-hidden="true" className="size-3.5" />
        <span className="sr-only">Switch shop</span>
      </button>

      <nav aria-label="Seller centre">
        <ul className="flex flex-col gap-1">{NAV.map(item)}</ul>
      </nav>

      <span className="grow" />

      <div className="mt-4 mb-2.5 flex flex-col gap-2 rounded-xl bg-night-2 p-3.5">
        <span className="text-xs text-night-muted">Shop health</span>
        <div className="flex items-center justify-between">
          <b className="text-white">Excellent</b>
          <span className="price text-night-green">96</span>
        </div>
        <div className="h-[5px] rounded-[3px] bg-night-track" role="progressbar" aria-label="Shop health" aria-valuenow={96} aria-valuemin={0} aria-valuemax={100}>
          <span className="block h-full w-[96%] rounded-[3px] bg-night-green-2" />
        </div>
      </div>

      <Link to={`/shop/${shop.id}`} onClick={onNavigate} className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-[13.5px] font-semibold text-white hover:bg-night-2">
        <Store aria-hidden="true" className="size-4" />
        View my shop
        <ArrowUpRight aria-hidden="true" className="size-3.5" />
      </Link>

      <div className="mt-1.5 flex items-center gap-2.5 border-t border-night-line px-2 py-2.5">
        <span className="grid size-8 shrink-0 place-items-center rounded-full text-xs font-bold text-red-hover" style={{ backgroundColor: TONES.beauty }} aria-hidden="true">
          {initials(SELLER.owner)}
        </span>
        <span className="flex flex-col">
          <b className="text-[13.5px] text-white">{SELLER.owner}</b>
          <span className="text-xs text-night-muted">Owner</span>
        </span>
      </div>
    </div>
  )
}

/** Dark seller-centre sidebar. Fixed column from 1024px; a top bar with a menu Sheet below that. */
export function SellerSidebar({ className }: { className?: string }) {
  return (
    <aside className={cn('sticky top-0 hidden h-dvh w-[260px] shrink-0 overflow-y-auto bg-ink lg:block', className)}>
      <SidebarBody />
    </aside>
  )
}

export function SellerTopBar() {
  const [open, setOpen] = useState(false)
  return (
    <div className="sticky top-0 z-30 flex h-14 items-center gap-3 bg-ink px-4 text-white lg:hidden">
      <Sheet open={open} onOpenChange={setOpen}>
        <SheetTrigger className="grid size-10 cursor-pointer place-items-center rounded-lg hover:bg-night-2" aria-label="Open seller menu">
          <Menu aria-hidden="true" className="size-[22px]" />
        </SheetTrigger>
        <SheetContent side="left" className="w-[280px] border-night-line bg-ink p-0 text-night-text [&>button]:text-night-text [&>button:hover]:bg-night-2 [&>button:hover]:text-white">
          <SheetTitle className="sr-only">Seller centre menu</SheetTitle>
          <SheetDescription className="sr-only">Navigate the seller centre</SheetDescription>
          <div className="h-full overflow-y-auto">
            <SidebarBody onNavigate={() => setOpen(false)} />
          </div>
        </SheetContent>
      </Sheet>
      <span className="font-display text-xl font-extrabold tracking-[-0.04em]">pola</span>
      <span className="mono-label text-[10px] text-night-muted">seller</span>
      <span className="ml-auto truncate text-[13.5px] font-semibold">{shop.name}</span>
    </div>
  )
}
