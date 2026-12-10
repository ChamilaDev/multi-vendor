# Pola — pages

Reference file in brackets.

## / — Home  [Main.dc.html]
1. Hero, two panels. Left (surface): kicker "Open every day · 1,240 sellers", display "The whole market, one cart." with a red hand-drawn underline that draws in, lead paragraph, Start shopping (→ /aisle/groceries) + Open a shop (→ /seller), trust row (same day in Colombo, cash on delivery, 7-day returns). Right (paper-2): three tilted floating photos (produce crate, serum, linen shirt) and a mini cart card "Your cart · 4 shops" whose lines appear one by one, total Rs 11,460.
2. Walk the aisles: 12 aisle tiles (Aisle 01…12, icon square, 4:3 photo, name, product count) → aisle page.
3. Marquee band (ink): delivery promises, red dots between.
4. Deals of the day: red countdown (hours / min / sec to midnight, live), 5 ProductCards with a red "% claimed" bar and units left.
5. Pola Fresh: green panel (headline, copy, farmer photo, Shop fresh) + "Fresh today" with chips (All fresh, Vegetables, Fruit, Dairy & eggs) filtering 8 cards.
6. Shops worth following: 4 shop cards with awning top, logo square, location, blurb, 3 product thumbnails, rating · sales, Visit shop → /shop/:id.
7. Editorial banners: Fashion (large, text card overlay), Beauty and Home (stacked). Image zoom on hover.
8. Picked for you: segmented tabs (All, Groceries, Beauty, Home, Fashion) filtering 10 cards.
9. Promise strip (4 columns between rules): delivered together, pay how you like, easy returns, sellers we've met.
10. Seller CTA (red band): headline, copy, Open your shop / See fees, 3 numbered steps.

## /aisle/:id  [Category.dc.html] — build for `groceries` (Groceries & Fresh); other aisles reuse the page with their products
Breadcrumb; kicker + d2 title + count; green "Delivering to Colombo 05 · next slot" pill. Sub-category chips with counts. Two columns:
- **Filters** (260px): price histogram + range slider, shop checkboxes (vendor badge + count), switches (same-day, on sale, cash on delivery), rating radios, "good to know" chips, Clear all.
- **Results**: count + sort (popular, price ↑, price ↓, best rated) + grid/list toggle; removable active-filter chips; 4-column grid with a 2-column red Kandy Spice promo card first (only when no filters); list view rows; empty state "Nothing on this shelf"; "Showing x of 3,860" + Load more.
All filters, sort and view live in the URL query so links and the back button work.

## /p/:slug  [Product.dc.html] — build with the linen shirt (SHIRT_DETAIL); other products use the same page without variants
Gallery (5 vertical thumbs + large 4:5 image with zoom on hover, sale tag, wish). Info: vendor pill (→ shop, Verified), title, stars · reviews · sold · in stock, price block (price, was, save amount, "3 interest-free payments"), colour swatches (change the main image tone/photo), size buttons (XXL sold out and struck through; "Only 2 left in M"), quantity stepper, Add to cart (→ "Added · View cart"), wish, Buy now (→ /checkout with this item), delivery card (date, cash on delivery, 7-day returns). Then: Often bought together (toggle items, live total, "Add all to cart"); tabs Details / Materials & care / Size guide (table) / Questions + seller card (rating, on-time %, reply time, Follow, Visit shop, Message); Reviews (big average, distribution bars, fit slider, filters All / With photos / 5 stars, review cards with Helpful toggle and Verified purchase); You might also like (5 cards).

## /shop/:id  [Store.dc.html] — build with Kandy Spice Co.
Awning band, wide cover photo, overlapping shop card (logo square, name, Verified, Ships within 24 h, description, rating · followers · sales · on-time · location, Follow shop (count +1), Message, Share). Tabs (Shop home, All products, Offers, About, Reviews). 3 coupon tickets (Collect → Collected). "From the mill" story with 3 figures and a photo. Product area: collection chips + in-shop search (filters live, empty state) + 5-column grid. Customer quotes + shipping / returns / payment card.

## /cart  [Cart.dc.html]
Kicker "n items · n shops", title, Continue shopping. Free-delivery progress bar (green; message flips at Rs 5,000). Select all. One card per **shop**: header (checkbox, logo, name → shop, delivery estimate: green "Pola Fresh · tonight 5–7 pm" for fresh shops), lines (checkbox, image, name, unit/variant, Save for later, Remove, stepper, line total, "each" price), shop subtotal. Saved for later (Move to cart). Empty state. Right: receipt summary (mono order no., items, delivery, coupon line, total, "3 × …" Pay Later, coupon input — POLA300 works, wrong codes show an error — Checkout button, secure note, zig-zag edge) + green "How your order arrives" note.

## /checkout  [Checkout.dc.html] — minimal header with steps (Cart ✓ · Checkout · Done)
Back to cart. 1 Delivery address (two address cards + New address). 2 Delivery time: fresh slots (one "Full", disabled) and Standard (free) / Express (Rs 450) for the box. 3 Payment: card (form slides open), cash on delivery, Pola Pay Later (3-payment plan appears), bank transfer. Right: order lines with qty badges, totals, "To pay now / on delivery / today", gift option, red Place order → 1.3 s "Placing order…" → success view (check draws, order number, two-part delivery message, Track your order / Keep shopping). react-hook-form + zod for the card fields.

## /orders  [Orders.dc.html]
Left: My orders (Active / Past / Returns segmented, order cards with status tag, thumbnails, date, total). Right: order header (number, placed time, Invoice, Get help), two shipment tabs. **Pola Fresh**: map card (SVG streets, flowing dashed route, rider dot moving along it, destination ping, rider bar with call / message) + ETA card (minutes counting down, step timeline, Leave at gate / Change slot). **One box**: arrival day, per-shop legs with progress bars and status, hub card, items with Return buttons. Address and payment strip.

## Seller centre (dark sidebar shell)  [SellerHome.dc.html, SellerProduct.dc.html]
Sidebar: logo + "seller", shop switcher, nav (Dashboard, Orders 12, Products 64, Inventory "4 low", Promotions, Payouts, Reviews, Messages 3, Shop settings), shop health card, View my shop, owner row.

### /seller — Dashboard
Header (date, greeting, range segmented, bell, Add product). Amber alert "12 orders must be packed before 6:00 pm". KPIs (sales, orders, conversion, rating). Sales chart (7 bars, Revenue / Orders toggle, hover tooltip) + ink payout card (Rs 412,780 with the fee breakdown). Orders to ship table (select, Mark packed one or many, Print labels). Low stock (steppers + Update stock), Best sellers (bars), Reviews to answer (Reply).

### /seller/products/new — Add product
Header (back, title, saved state, Save draft, Publish → toast). Photos grid (cover spans 2 rows, add/remove), basic details (name with counter, aisle, category, brand, description with toolbar and "Suggest from title", tags), sizes and stock table (switch, editable price/stock, SKU, add/remove size), pricing with live "customer pays / Pola fee 8% / you earn". Right: live preview card, listing-quality score and checklist, visibility switches.

## Also build
- `/credits` (photo credits from image-credits.ts), 404 page, `/search?q=` reusing the aisle results layout (match product and shop names).
