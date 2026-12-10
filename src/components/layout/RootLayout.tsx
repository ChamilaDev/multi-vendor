import { Outlet, ScrollRestoration } from 'react-router-dom'

/** App shell. SiteHeader / SiteFooter, CheckoutHeader and SellerSidebar slot in here later. */
export function RootLayout() {
  return (
    <div className="flex min-h-dvh flex-col">
      <Outlet />
      <ScrollRestoration />
    </div>
  )
}
