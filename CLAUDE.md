# Pola — project rules for Claude Code

Pola is a multi-vendor marketplace for Sri Lanka: groceries and fresh food, fashion, beauty, home, electronics and more, sold by independent shops (Kandy Spice Co., Galle Loom House, Lotus Skin Lab…). Shoppers fill one cart from many shops; fresh items arrive the same evening and everything else is packed into one box at the Colombo hub. Sellers run their shop from the Seller centre.

It is **front-end only** for now: no backend, no real payments or auth. All data lives in `src/data/catalog.ts`. Cart, saved items, follows, collected coupons, orders and seller edits live in zustand stores persisted to localStorage, so the demo feels real. Anything that would "send" something shows a toast.

## Read these first
- `DESIGN.md` — tokens, type, components and motion. Follow it exactly.
- `PAGES.md` — every route, its sections in order, and its behaviour.
- `IMAGES.md` — the photo shot list and download rules.
- `design-system/globals.css` → `src/index.css` (Tailwind v4 + shadcn theme).
- `design-system/motion.ts` → `src/lib/motion.ts`
- `data/catalog.ts` → `src/data/catalog.ts` — vendors, products, aisles, deals, demo cart, demo order, seller data. **If a number in a reference file differs from catalog.ts, catalog.ts wins.**
- `reference/*.dc.html` — the approved designs. Open the matching file in a browser before building a page (it loads `reference/pola.css`) and match its layout, spacing and copy. The state and sample data for each screen are in the script at the bottom of the file. Rebuild with React + Tailwind; never paste the HTML.

## Stack
- **React 19 + Vite + TypeScript (strict)**
- **Tailwind CSS v4** (`@tailwindcss/vite`) + **shadcn/ui** (Vite setup): Button, Input, Label, Textarea, Select, Checkbox, RadioGroup, Switch, Tabs, Dialog, Sheet, DropdownMenu, Popover, Tooltip, Slider, Separator, Sonner
- **React Router v7** (`createBrowserRouter`)
- **zustand** + `persist`
- **motion** (`motion/react`) for entrances, layout animations, the cart badge bump and the add-to-cart button morph
- **lucide-react** icons, stroke 1.7
- **react-hook-form + zod** for checkout and seller forms
- **sharp** (dev) for `scripts/optimize-images.mjs`

## Folder structure
```
public/images/{products,aisles,scenes}/   photos from IMAGES.md (+ optimised .webp)
scripts/optimize-images.mjs
src/
  main.tsx, App.tsx, routes.tsx, index.css
  data/catalog.ts, data/image-credits.ts
  lib/motion.ts, lib/utils.ts (cn, formatRs, initials), lib/selectors.ts (productById, vendorById, cart totals)
  store/cart.ts       lines {productId, qty, variant, selected}, saved-for-later, coupon, bump counter
  store/wishlist.ts   saved products, followed shops, collected coupons
  store/orders.ts     placed orders (seeded with DEMO_ORDER)
  store/seller.ts     packed orders, stock edits, draft product
  components/layout/  SiteHeader (strip, search bar, aisle nav, MegaMenu), SiteFooter (awning edge), CheckoutHeader, SellerSidebar, MobileNav (Sheet), ScrollToTop
  components/shop/    ProductImage, ProductCard, AddToCartButton (Add ⇄ stepper), WishButton, VendorBadge, Stars, Price, Countdown, AisleTile, ShopCard, Awning, Marquee, FilterSidebar, ActiveFilters, SortSelect, ViewToggle, CouponTicket
  components/cart/    ShopGroup, CartLine, FreeDeliveryBar, ReceiptSummary
  components/seller/  KpiCard, SalesChart, PayoutCard, OrdersToShip, LowStock, PhotoGrid, VariantTable, EarningsStrip, ListingQuality
  pages/              Home, Aisle, Product, Store, Cart, Checkout, OrderSuccess, Orders, seller/Dashboard, seller/AddProduct, Credits, NotFound
```

## Rules
- Money is LKR in whole rupees, shown as `Rs 1,290` (`formatRs`). Dates are en-LK ("Fri, 11 Dec").
- Cart totals: subtotal of selected lines; delivery Rs 350 under Rs 5,000, otherwise free; coupon POLA300 takes Rs 300 off. With DEMO_CART the total is **Rs 14,440** with free delivery.
- The cart groups lines **by shop** everywhere (cart, checkout summary, order tracking). Fresh items (`fresh: true`) are a separate delivery.
- Every product card everywhere uses the same `ProductCard` and `AddToCartButton` (the button turns into a green − qty + stepper once the item is in the cart; the header badge bumps).
- No hard-coded hex values in components except data colours (vendor colour, tone, swatches); use theme tokens.
- Accessibility: real buttons and links, labelled icon buttons, `role="switch"` toggles, tables with `<th scope>`, focus rings visible, dialogs and sheets trap focus, alt text from `imageAlt`.
- Responsive: designed at 1440; header collapses to logo + search + cart + menu Sheet under 1024px; grids drop to 2 columns under 768px; filters become a Sheet; check 390px.
- `npm run build` and `npm run lint` pass with zero errors after every prompt.
