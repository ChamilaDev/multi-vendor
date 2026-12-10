# Pola: prompts for Claude Code

## Before you start
1. Unzip this pack into `E:\work\PORTFOLIO-PROJECTS\`. You get a folder called `pola` (rename it if you like).
2. Make sure `CLAUDE.md` sits directly inside that folder, not one folder deeper.
3. Open a terminal there and run `claude`. Claude Code reads `CLAUDE.md` automatically.
4. Paste the prompts **one at a time**, in order. After each one, check it in the browser (`npm run dev`, usually http://localhost:5173) before the next.
5. Don't rename `design-system`, `data` or `reference`; the prompts look for them by name.

Tip: use plan mode (Shift+Tab twice) for prompt 1, approve the plan, then let it run. Run `/clear` between prompts if the session gets long. Prompt 2 (images) can run before or after the others; the site works with placeholders until the photos arrive.

---

## Prompt 1: Project setup
```
Read CLAUDE.md, DESIGN.md, PAGES.md and IMAGES.md first.

Set up the project in this folder (keep the existing docs and folders):
- React + Vite + TypeScript (react-ts template, in the current folder), following the official shadcn/ui Vite guide with Tailwind CSS v4 and the "@/" alias.
- Install react-router-dom, zustand, motion, lucide-react, sonner, react-hook-form, zod, @hookform/resolvers, tw-animate-css, and sharp as a dev dependency.
- Replace src/index.css with design-system/globals.css. Copy data/catalog.ts to src/data/catalog.ts and design-system/motion.ts to src/lib/motion.ts. Create an empty src/data/image-credits.ts with the type { file, photographer, source, pageUrl }[].
- Add shadcn components: button, input, label, textarea, select, checkbox, radio-group, switch, tabs, dialog, sheet, dropdown-menu, popover, tooltip, slider, separator, sonner.
- Restyle them to DESIGN.md: buttons 44px radius 10 (sm 34/8, lg 54/12) with variants ink (default), red, green, outline, ghost; inputs 46px with an ink focus ring; checkbox 18px radius 5 ink when checked; switch 38×22 green when on; chips and a segmented control as components.
- Create public/images/{products,aisles,scenes}.
- App.tsx: <MotionConfig reducedMotion="user">, <Toaster position="bottom-center" />, RouterProvider. routes.tsx with every route in PAGES.md (/, /aisle/:id, /p/:slug, /shop/:id, /search, /cart, /checkout, /orders, /seller, /seller/products/new, /credits, 404) pointing to placeholder pages.

Run npm run build and npm run lint, fix every error, and show me the folder tree.
```

## Prompt 2: Download the images
```
Follow IMAGES.md exactly. Find and download real photographs for every file in the shot list (scenes, aisles and all products), from Unsplash or Pexels only.
For each file:
1. Search Unsplash (or Pexels) with the search ideas given, and pick a photo that matches "What it must show": unbranded product, natural light, warm calm background, no logos or readable labels, no face as the main subject. Keep the product photos looking like one consistent set.
2. Download the full-size file into public/images/<path> with the exact file name (Unsplash: the images.unsplash.com URL with ?w=1600&q=80&fm=jpg for products and aisles, ?w=2400 for scenes). Don't hotlink.
3. Add photographer, source and page URL to src/data/image-credits.ts.
Then write scripts/optimize-images.mjs with sharp: crop products to 1:1 and aisles to 4:3 (cover, centre), scenes to the ratio in IMAGES.md; output <name>-1200.webp and <name>-600.webp for products and aisles, <name>-2400.webp, -1600.webp, -900.webp for scenes, plus a <name>.jpg fallback, quality 78. Add "images:optimize" to package.json and run it.
Finally print a table: file, found yes/no, size in KB. If any download was blocked, list the missing files with the page URLs you chose so I can download them by hand.
```

## Prompt 3: Stores, header, footer and the product card
```
Build the shared pieces:
1. Stores (zustand + persist): cart (seeded with DEMO_CART and SAVED_FOR_LATER; add, setQty, remove, toggleSelect, saveForLater, moveToCart, applyCoupon, a bump counter that increases on every add), wishlist (products, followed shops, collected coupons), orders (seeded with DEMO_ORDER), seller (packed orders, stock edits, product draft). lib/selectors.ts: productById, vendorById, productsByVendor, cartGroups (by shop, fresh shops flagged) and cartTotals (subtotal of selected lines, delivery Rs 350 under Rs 5,000, POLA300 coupon) — the demo cart must total Rs 14,440 with free delivery.
2. ProductImage: <picture> with the webp srcset and jpg fallback from the image path, lazy by default, tone background + dot pattern behind it, hover zoom when inside a card, works when the file is missing.
3. ProductCard and AddToCartButton exactly like reference/Main.dc.html (vendor badge, 2-line name, unit · rating, price with the old price under it, sale tag, wish heart; "Add" pill that morphs into the green − qty + stepper with motion, AnimatePresence).
4. SiteHeader per DESIGN.md (open reference/Main.dc.html): black strip, logo (the awning mark SVG from the reference), search with aisle select that goes to /search?q=, Account, Saved, Cart with the red badge that bumps (motion bump keyed on the counter), aisle nav with the "All aisles" MegaMenu (aisle list on hover, sub-categories in 3 columns, promo card, closes on Escape and outside click), red Deals link scrolling to #deals. Under 1024px: logo, search, cart and a menu Sheet.
5. SiteFooter with the awning edge, CheckoutHeader with the steps, SellerSidebar (dark) per reference/SellerHome.dc.html.
Add a /kit route that shows the cards, buttons and header states. Build and lint.
```

## Prompt 4: Home
```
Open reference/Main.dc.html and build / per PAGES.md, in order, with the motion in DESIGN.md:
hero (underline draws, three floating tilted photos, mini cart lines appearing one by one), aisle tiles, marquee band, Deals of the day with a live countdown to midnight (digits tick) and claimed bars, Pola Fresh panel + Fresh today chips (grid animates with layout), Shops worth following (awning cards, thumbnails = first 3 products of each shop), editorial banners, Picked for you tabs, promise strip, red seller band.
Use whileInView (once) for sections below the fold. Check 1440, 1024, 768 and 390. Build and lint.
```

## Prompt 5: Aisle, search and product
```
Open reference/Category.dc.html and reference/Product.dc.html.
1. /aisle/:id (build groceries fully): breadcrumb, header, sub-category chips, FilterSidebar (price histogram + slider, shops, switches, rating, good-to-know chips), sort, grid/list toggle, active chips, the Kandy Spice promo card, empty state, Load more. All filter state in the URL query (useSearchParams). Grid animates with layout + AnimatePresence. Under 1024px the sidebar becomes a "Filters · n" Sheet with a "Show n products" button.
2. /search?q= reuses the same results layout, matching product and shop names.
3. /p/:slug: build the linen shirt with SHIRT_DETAIL (gallery thumbs, zoom on hover, colour swatches, sizes with sold-out state and low-stock note, qty stepper, Add to cart → "Added · View cart", Buy now, delivery card, often bought together with live total, tabs incl. the size table, seller card with Follow, reviews with distribution bars, fit slider, filters and Helpful toggle, You might also like). Other products use the same page without variants and with generic copy. 404 for unknown slugs.
Build and lint.
```

## Prompt 6: Shop page and cart
```
Open reference/Store.dc.html and reference/Cart.dc.html.
1. /shop/:id (Kandy Spice Co. has full content; other shops use their data with the story hidden if missing): awning, cover, overlapping shop card with Follow (+1), tabs, coupon tickets (Collect → Collected, stored), story, collection chips + in-shop search with empty state, product grid, quotes, policies.
2. /cart: free-delivery bar, select all, groups by shop with fresh delivery estimates, lines with select / qty / save for later / remove (animate out with layout), saved for later, empty state, receipt summary with the zig-zag edge, POLA300 coupon with success and error messages, checkout button, "How your order arrives" note. Totals come from cartTotals.
Build and lint.
```

## Prompt 7: Checkout, success and order tracking
```
Open reference/Checkout.dc.html and reference/Orders.dc.html.
1. /checkout with CheckoutHeader: address cards, fresh delivery slots (one full), Standard / Express for the box (Express adds Rs 450), payment radio cards (card form animates in and is validated with react-hook-form + zod only when card is chosen; Pay Later shows the 3-payment plan), order lines with qty badges, totals, gift option. Place order → 1.3 s "Placing order…" → success view (check draws, order number) → creates an order in the orders store and clears the selected cart lines. Empty cart → friendly message.
2. /orders: order list (Active / Past / Returns), shipment tabs. Fresh: SVG map with the flowing dashed route, the rider dot moving along the path (motion offset or animate along the path), destination ping, rider bar, ETA counting down each minute, step timeline. Box: per-shop legs with progress bars, hub card, item list with Return.
Build and lint.
```

## Prompt 8: Seller centre
```
Open reference/SellerHome.dc.html and reference/SellerProduct.dc.html.
1. /seller: header with range segmented and Add product, the amber packing alert, KPI cards, SalesChart (7 bars from SELLER.week, Revenue / Orders toggle, bars grow, hover + keyboard tooltip), ink payout card with the fee breakdown (numbers from SELLER.payout must add up), Orders to ship table (select rows, Mark packed single and bulk, count goes down), Low stock steppers + Update stock, Best sellers bars, Reviews to answer with Reply.
2. /seller/products/new: photo grid (cover spans two rows; add opens a file picker and shows a local preview; remove), basic details (name counter, aisle/category selects, brand, description with "Suggest from title", tags), sizes table (switch, editable price/stock, generated SKU, add/remove), pricing with live 8% fee and "you earn", live preview card, listing-quality checklist, visibility switches, Save draft / Publish with toasts. react-hook-form + zod; the draft persists in the seller store.
Build and lint.
```

## Prompt 9: QA and polish
```
Full pass against PAGES.md, DESIGN.md and the reference files:
- Every route at 1440, 1024, 768 and 390: no overflow; grids drop columns; tables scroll or stack on mobile; filters and mega menu become Sheets.
- Keyboard: tab through each page; focus rings visible; mega menu, dialogs and sheets work with the keyboard and Escape.
- OS "reduce motion" on: nothing moves (countdown still updates its numbers), everything visible.
- Numbers add up: cart totals (demo Rs 14,440), free-delivery threshold, coupon, checkout with Express, seller payout (Rs 412,780).
- Images: every photo loads from public/images in webp with jpg fallback; missing ones show the tone placeholder; hero images eager, the rest lazy; no layout shift (width/height or aspect-ratio set). /credits lists every photo.
- Lighthouse 90+ performance and 95+ accessibility, best practices and SEO; a title and meta description per route.
- No hard-coded hex outside data and index.css. No any. Remove /kit.
- npm run build and npm run lint with zero warnings. Give me a short list of what you changed.
```

## Optional prompt 10: Deploy to Vercel
```
Prepare for Vercel: add a vercel.json rewrite so client-side routes work on refresh and long cache headers for /images, confirm the build output, and give me the exact steps to deploy from GitHub.
```

---

## Notes
- Demo shopper: Ruwani Fernando (Colombo 05). Demo seller: Sachini Bandara, Kandy Spice Co. Coupon that works: `POLA300`.
- All shops, people and numbers are made up for the demo; change them in `src/data/catalog.ts`.
- Payments, delivery tracking and accounts are simulated. A real backend (auth, orders, seller payouts, image uploads) is a separate step; the stores are shaped so they can be swapped for API calls later.
