import { useState } from 'react'
import { Outlet, ScrollRestoration } from 'react-router-dom'

import { CheckoutHeader } from './CheckoutHeader'
import type { CheckoutStep } from './checkout-step'
import { ScrollToTop } from './ScrollToTop'
import { SellerSidebar, SellerTopBar } from './SellerSidebar'
import { SiteFooter } from './SiteFooter'
import { SiteHeader } from './SiteHeader'

/** App shell: scroll handling for every route. */
export function RootLayout() {
  return (
    <>
      <Outlet />
      <ScrollRestoration />
      <ScrollToTop />
    </>
  )
}

/** Shopper pages: strip + header + aisle nav, page, footer with the awning edge. */
export function ShopLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <a href="#main" className="sr-only z-50 rounded-lg bg-ink px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-2 focus:left-2">
        Skip to content
      </a>
      <SiteHeader />
      <main id="main" className="flex-1">
        <Outlet />
      </main>
      <SiteFooter />
    </div>
  )
}

/** Checkout: logo, steps and "Secure checkout" only. */
export function CheckoutLayout() {
  const [step, setStep] = useState<CheckoutStep>(2)
  return (
    <div className="flex min-h-dvh flex-col">
      <CheckoutHeader step={step} />
      <main id="main" className="flex-1">
        <Outlet context={setStep} />
      </main>
    </div>
  )
}

/** Seller centre: dark sidebar (a top bar with a menu Sheet under 1024px). */
export function SellerLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-paper lg:flex-row">
      <SellerTopBar />
      <SellerSidebar />
      <main id="main" className="flex min-w-0 flex-1 flex-col">
        <Outlet />
      </main>
    </div>
  )
}
