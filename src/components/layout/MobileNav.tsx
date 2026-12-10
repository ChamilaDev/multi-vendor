import { ChevronRight, Menu, Package, Store, User, Zap } from 'lucide-react'
import { useState, type MouseEvent, type ReactNode } from 'react'
import { Link } from 'react-router-dom'

import { Sheet, SheetClose, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import { AISLES, DELIVERY, SHOPPER } from '@/data/catalog'
import { cn } from '@/lib/utils'

import { Logo } from './Logo'
import { useGoToDeals } from './useGoToDeals'

function Row({ to, icon, children, trailing, onClick, className }: { to: string; icon?: ReactNode; children: ReactNode; trailing?: ReactNode; onClick?: (e: MouseEvent) => void; className?: string }) {
  return (
    <SheetClose asChild>
      <Link to={to} onClick={onClick} className={cn('flex h-11 items-center gap-3 rounded-lg px-3 text-[14.5px] font-semibold transition-colors hover:bg-sunken', className)}>
        {icon}
        <span className="flex-1">{children}</span>
        {trailing}
      </Link>
    </SheetClose>
  )
}

/** Menu Sheet for screens under 1024px: account, every aisle, deals, seller links. */
export function MobileNav({ className }: { className?: string }) {
  const [open, setOpen] = useState(false)
  const goToDeals = useGoToDeals()

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger className={cn('grid size-10 shrink-0 cursor-pointer place-items-center rounded-lg transition-colors hover:bg-sunken', className)} aria-label="Open menu">
        <Menu aria-hidden="true" className="size-[22px]" />
      </SheetTrigger>
      <SheetContent side="left" className="w-[86%] gap-0 overflow-y-auto p-0 sm:max-w-sm">
        <SheetHeader className="gap-1 border-b border-line p-4 pr-14">
          <SheetTitle className="sr-only">Menu</SheetTitle>
          <Logo onClick={() => setOpen(false)} className="self-start" />
          <SheetDescription className="mt-2 text-[13.5px] text-ink-3">
            Deliver to <b className="text-ink">Colombo 05</b> · Fresh by 7 pm if you order by {DELIVERY.freshCutoff}
          </SheetDescription>
        </SheetHeader>

        <nav aria-label="Menu" className="flex flex-col gap-0.5 p-2">
          <Row to="/orders" icon={<User aria-hidden="true" className="size-5" />}>
            Hello, {SHOPPER.name.split(' ')[0]} · Account
          </Row>
          <Row to="/orders" icon={<Package aria-hidden="true" className="size-5" />}>
            Track an order
          </Row>
          <Row
            to="/#deals"
            onClick={(e) => {
              e.preventDefault()
              setOpen(false)
              // Wait for the sheet to close and release the scroll lock.
              window.setTimeout(() => goToDeals(), 320)
            }}
            icon={<Zap aria-hidden="true" className="size-5" />} className="text-red hover:bg-red-soft">
            Deals of the day
          </Row>

          <p className="mono-label mt-3 mb-1 px-3 text-ink-3">Aisles</p>
          {AISLES.map((a) => (
            <Row key={a.id} to={`/aisle/${a.id}`} trailing={<ChevronRight aria-hidden="true" className="size-4 text-ink-4" />} className="font-medium">
              <span className="mono-label mr-2.5 text-ink-4">{a.number}</span>
              {a.name}
            </Row>
          ))}

          <p className="mono-label mt-3 mb-1 px-3 text-ink-3">Sellers</p>
          <Row to="/seller" icon={<Store aria-hidden="true" className="size-5" />}>
            Sell on Pola
          </Row>
          <Row to="/help">Help</Row>
        </nav>
      </SheetContent>
    </Sheet>
  )
}
