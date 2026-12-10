# Reference designs

The approved Pola screens, exported from the design canvas. Open any `.dc.html` file in a browser; each loads `pola.css` from this folder.

| File | Route |
|---|---|
| Main.dc.html | / |
| Category.dc.html | /aisle/groceries |
| Product.dc.html | /p/handloom-linen-shirt |
| Store.dc.html | /shop/spice |
| Cart.dc.html | /cart |
| Checkout.dc.html | /checkout (and the success view) |
| Orders.dc.html | /orders |
| SellerHome.dc.html | /seller |
| SellerProduct.dc.html | /seller/products/new |

They are a visual and copy reference only. Grey-beige tinted boxes labelled `img · …` are where photos go (see IMAGES.md). `{{…}}`, `<sc-for>` and `<sc-if>` are the canvas's template syntax, so some text shows as placeholders when opened directly; the data and state each screen uses are in the script at the bottom of its file (class `Component`, method `renderVals`). Rebuild with React + Tailwind using `src/data/catalog.ts`. If a number here differs from `catalog.ts`, `catalog.ts` wins.
