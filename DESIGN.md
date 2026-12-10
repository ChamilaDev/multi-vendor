# Pola — design

A warm, editorial market. It must **not** look like a template: no purple gradients, no glass, no emoji, no floating blobs. Paper background, black ink, red used only for deals and urgency, green only for fresh food, delivery and success. Details that make it Pola: striped market-stall **awnings** on shop cards, the store header and the footer edge; aisle numbers in mono ("Aisle 01"); a cart summary styled like a paper **receipt** with a zig-zag bottom edge; dashed rules.

## Colour (`design-system/globals.css`)
| Token | Hex | Use |
|---|---|---|
| paper / paper-2 | #f5f1e8 / #efe9dc | page background / hero panel |
| surface | #fffdf8 | cards, header, inputs |
| sunken / hover | #f1ece1 / #ebe4d5 | segmented bg, table header / hover fill, progress track |
| line / line-2 | #e3dccd / #d3cab7 | borders / input + outline button borders |
| ink / ink-2 / ink-3 / ink-4 | #17150f / #47423a / #6e685c / #a39b8b | text; primary buttons are ink; ink-4 decorative only |
| red / red-h / red-soft | #d6402a / #bb3420 / #fbe7e1 | deals, sale tags, countdown, place-order button, seller CTA band |
| green / green-h / green-soft | #1f6a46 / #185638 / #e2efe6 | fresh, delivery, in-cart stepper, success |
| amber / amber-soft, blue / blue-soft | #9a5b06 / #fbefd2, #2747a8 / #e6ebf8 | warnings, low stock / info |
| star | #c98a0b | rating stars only |

Each product has a `tone` (placeholder colour by aisle) shown behind its photo while loading.

## Type
- **Bricolage Grotesque** (variable, opsz 12–96, wght 400–800) for display, headings and **all prices**. **Instrument Sans** 400–700 for UI. **JetBrains Mono** 400/500 for small uppercase labels (kickers, aisle numbers, image captions, order numbers).
- Display 76/0.95 700 −0.035em · d2 44/1.02 · h1 32/1.1 · h2 22/1.2 · h3 17/1.3 · body 15/1.5 · small 13.5 · micro 12 · mono label 11 uppercase 0.04–0.06em.
- Kicker = mono label with an 18px rule before it.

## Layout
- Container 1320 max, 40px side padding. Sections 56–72px apart.
- **Header**: black top strip (36px: deliver-to, Fresh cutoff, Sell on Pola, Track order, Help, language), white bar (76px: logo, big search with aisle select and black search button, Account, Saved, Cart with red count badge), aisle nav (48px: "All aisles" mega menu button, aisle links, red "Deals of the day").
- **Mega menu**: full-width panel under the header: aisle list (hover selects) · sub-category links in 3 columns · promo card.
- **Footer**: ink, starts with an awning edge (red/paper scallops), 5 columns, newsletter input, payment tags.
- Cards: surface, 1px line, radius 16. Product images radius 14. Hero panels radius 22–26.

## Components
- Buttons: 44px radius 10 (sm 34/8, lg 54/12). Ink (primary), red (deal / place order), green (fresh / added), outline, text. Press scale .97.
- **ProductCard**: square image (hover zoom 1.05 over 0.7s), sale tag top-left (red), wish heart top-right (fills red), vendor badge (coloured 16px square with initials + shop name), name (2 lines max), unit · stars rating (count), price (Bricolage 18) with struck-through old price under it, **Add** pill → green stepper.
- Chips 34px pill (selected = ink). Segmented control on sunken. Checkbox 18 radius 5 (ink when on). Radio 18. Switch 38×22 (green when on).
- Inputs 46px radius 10, line-2 border, ink focus ring.
- Tags 22px radius 5, 11.5px 700.
- **Awning**: a stripe band (shop colour / surface, 18px stripes) with a scalloped bottom edge (CSS mask of 18px circles).
- **Receipt**: summary card with mono order number, dashed rules and a 14px zig-zag bottom edge.
- **Coupon ticket**: dashed border, left stub with big amount, Collect → Collected (green).

## Motion (`design-system/motion.ts`)
- Page entrance: sections fade up 16px, 0.7s, stagger 70ms. Below the fold: reveal on scroll (`whileInView`, once).
- Hero: headline underline draws (SVG stroke), three photo cards float gently (7–8s loops, slightly rotated), the mini-cart lines appear one by one.
- Marquee band: 38s loop, pauses on hover.
- Countdown digits tick every second (digit slides in).
- Add to cart: button morphs to the stepper (scale pop); header cart badge bumps (scale 1.35).
- Filters / tabs: product grids animate with `layout` + `AnimatePresence`.
- Mega menu drops 8px + fades. Cards lift 3px with a soft shadow on hover.
- Checkout success: check mark draws; order tracking: dashed route flows and the rider dot moves along the path; delivery progress bars grow.
- Seller chart: bars grow from the bottom, tooltip on hover.
- `<MotionConfig reducedMotion="user">`; with reduced motion nothing moves and everything is visible. Animate only transform and opacity (plus SVG stroke-dashoffset).
