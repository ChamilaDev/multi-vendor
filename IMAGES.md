# Images: download real photos

The approved design shows tinted boxes where photos go, each labelled `img · …`. **The built site uses real photographs.** Claude Code downloads them from free stock libraries into `public/images/`. Every image in `src/data/catalog.ts` already points at the file name below.

## Rules
- **Sources:** only **Unsplash** (unsplash.com) or **Pexels** (pexels.com). Both allow free commercial use.
- **Never use:** Google Images, social media, other shops or marketplaces (Daraz, Amazon, Keells and so on), or any photo showing a real brand's logo or packaging label. Plain, unbranded products only. Avoid photos where a person's face is the main subject.
- **Look:** natural light, warm and calm, plain or natural backgrounds (wood, linen, stone, paper). Product photos should feel like one set: similar light, the product centred, room around it.
- **Download, don't hotlink.** Save each file into `public/images/` at the exact path below. For Unsplash use the `images.unsplash.com/photo-…` URL with `?w=1600&q=80&fm=jpg` (products) or `?w=2400&q=80&fm=jpg` (scenes and banners).
- **Crop and optimise** with `sharp` in `scripts/optimize-images.mjs`: products and shop thumbnails to **1:1** (cover crop, centre), aisles to **4:3**, scenes to the ratio given. Output `.webp` at 1200w and 600w (products, aisles) or 2400w, 1600w and 900w (scenes), plus a `.jpg` fallback, quality 78. Use `<picture>` with `srcset` and `sizes`.
- **Credit** every photo in `src/data/image-credits.ts` (file, photographer, source, page URL) and list them on `/credits`, linked from the footer.
- **Fallback:** the `ProductImage` component shows the product's `tone` colour with a faint dot pattern (like the design) until the photo loads, and keeps showing it if the file is missing. Nothing may break if an image is absent.
- If downloads are blocked (network or proxy), stop and tell me which files are missing and the page URLs you picked, so I can download them by hand.

## Scenes and banners
| File | What it must show | Ratio | Search ideas | Used on |
|---|---|---|---|---|
| `scenes/hero-produce-crate.jpg` | A wooden crate of mixed fresh vegetables and fruit at a market, top-down or 3/4 view. | 4:5 | "vegetable crate market", "fresh produce crate" | Home hero (tilted card) |
| `scenes/fresh-farmer.jpg` | Hands or a farmer holding a basket of leafy greens, outdoors, green tones. | 3:4 | "farmer basket greens", "harvest basket hands" | Home · Pola Fresh panel |
| `scenes/fashion-handloom.jpg` | Someone in a loose linen shirt or dress, warm coastal or old-town setting, face not the focus. | 3:2 | "linen outfit summer street", "linen dress coastal town" | Home · Fashion banner |
| `scenes/beauty-ayurveda.jpg` | Herbal skincare bottles with leaves, turmeric or flowers on stone. | 3:2 | "herbal skincare leaves", "natural cosmetics stone" | Home · Beauty banner |
| `scenes/home-clay-cane.jpg` | Terracotta pots, cane or rattan baskets in a bright room. | 3:2 | "terracotta pots rattan basket" | Home · Home & Living banner |
| `scenes/spice-promo.jpg` | Small bowls of colourful ground spices, top-down. Cropped to a circle in the design. | 1:1 | "spice bowls top view" | Aisle page · Kandy Spice promo |
| `scenes/spice-mill-banner.jpg` | Spice market: open sacks or baskets of spices, wide. | 5:1 (crop from a wide photo) | "spice market sacks", "spices baskets market" | Store page cover |
| `scenes/spice-roasting.jpg` | Spices being dry-roasted in an iron pan or wok. | 1:1 | "roasting spices pan", "toasting spices cast iron" | Store · From the mill, Seller add-product |
| `scenes/weaver-loom.jpg` | Hands working at a wooden handloom with thread. | 4:5 | "handloom weaving hands", "wooden loom weaving" | Product gallery (5th photo) |
| `products/shirt-worn.jpg` | A person wearing a beige linen shirt, side view, face cropped or turned away. | 4:5 | "beige linen shirt man" | Product gallery |
| `products/shirt-weave.jpg` | Close-up of linen fabric texture. | 4:5 | "linen fabric texture close up" | Product gallery |
| `products/shirt-buttons.jpg` | Close-up of wooden or shell buttons on a linen shirt. | 4:5 | "shirt buttons close up linen" | Product gallery |

## Aisles (4:3)
| File | What it must show | Search ideas |
|---|---|---|
| `aisles/groceries.jpg` | Groceries: pantry shelf with jars and sacks. | "pantry shelf jars" |
| `aisles/fresh.jpg` | Fresh: vegetables at a market stall. | "vegetable market stall" |
| `aisles/fashion.jpg` | Fashion: folded batik fabrics. | "folded batik fabric" |
| `aisles/beauty.jpg` | Beauty: skincare bottles on stone. | "skincare bottles stone" |
| `aisles/home-living.jpg` | Home & Living: clay pots and cane baskets. | "clay pots cane baskets" |
| `aisles/electronics.jpg` | Electronics: headphones on a desk. | "headphones desk minimal" |
| `aisles/baby-kids.jpg` | Baby & Kids: wooden toys. | "wooden toys" |
| `aisles/pharmacy.jpg` | Pharmacy: vitamins and first aid. | "vitamins first aid" |
| `aisles/pets.jpg` | Pets: dog with a bowl. | "dog food bowl" |
| `aisles/sports.jpg` | Sports: cricket bat and ball on grass. | "cricket bat ball" |
| `aisles/books.jpg` | Books: stack of books. | "stack of books" |
| `aisles/seafood.jpg` | Seafood: fishing boat catch. | "fishing boat catch" |

## Products (1:1, unbranded)
Shop cards on the home page use the first three products of each shop as thumbnails, so they need no extra files.

| File | Product | What it must show | Search ideas |
|---|---|---|---|
| `products/onion.jpg` | Big red onions (Pettah Wholesale Co.) | Red onions in a jute sack, no visible brand label | "red onions sack market" |
| `products/rice.jpg` | Keeri samba rice (Pettah Wholesale Co.) | Keeri samba rice grains, no visible brand label | "white rice grains bowl" |
| `products/tea.jpg` | Dimbula BOP black tea (Dimbula Leaf) | Loose leaf ceylon tea, no visible brand label | "loose black tea leaves" |
| `products/kingcoco.jpg` | King coconut, organic (Gampaha Greens) | Orange king coconuts, no visible brand label | "king coconut orange" |
| `products/seer.jpg` | Seer fish, steaks (Negombo Catch) | Seer fish steaks on ice, no visible brand label | "fish steaks on ice" |
| `products/banana.jpg` | Ambul bananas (Gampaha Greens) | Bunch of ambul bananas, no visible brand label | "small bananas bunch" |
| `products/curry.jpg` | Roasted curry powder (Kandy Spice Co.) | Dark roasted curry powder, no visible brand label | "dark curry powder bowl" |
| `products/kithul.jpg` | Pure kithul treacle (Sinharaja Kithul) | Kithul treacle in glass bottle, no visible brand label | "syrup glass bottle dark" |
| `products/milk.jpg` | Fresh full-cream milk (Nuwara Dairy) | Milk bottle, no visible brand label | "milk glass bottle" |
| `products/carrot.jpg` | Nuwara Eliya carrots (Gampaha Greens) | Fresh carrots with tops, no visible brand label | "carrots with green tops" |
| `products/eggs.jpg` | Free-range eggs (Gampaha Greens) | Brown eggs in carton, no visible brand label | "brown eggs carton" |
| `products/pineapple.jpg` | Kurunegala pineapple (Gampaha Greens) | Whole pineapple, no visible brand label | "whole pineapple" |
| `products/dhal.jpg` | Mysore dhal (Pettah Wholesale Co.) | Red lentils in bowl, no visible brand label | "red lentils bowl" |
| `products/cocooil.jpg` | Virgin coconut oil, cold pressed (Gampaha Greens) | Coconut oil jar, no visible brand label | "coconut oil jar" |
| `products/limes.jpg` | Limes (Gampaha Greens) | Green limes, no visible brand label | "green limes" |
| `products/prawns.jpg` | Lagoon prawns, cleaned (Negombo Catch) | Raw prawns on ice, no visible brand label | "raw prawns ice" |
| `products/cinnamon.jpg` | Ceylon cinnamon quills, Alba (Kandy Spice Co.) | Cinnamon quills tied with string, no visible brand label | "cinnamon sticks bundle" |
| `products/kurakkan.jpg` | Kurakkan flour (Pettah Wholesale Co.) | Finger millet flour, no visible brand label | "millet flour bowl" |
| `products/chilli.jpg` | Chilli powder, extra hot (Kandy Spice Co.) | Red chilli powder, no visible brand label | "red chili powder" |
| `products/pepper.jpg` | Black pepper, whole (Kandy Spice Co.) | Black peppercorns, no visible brand label | "black peppercorns" |
| `products/cardamom.jpg` | Green cardamom pods (Kandy Spice Co.) | Green cardamom pods, no visible brand label | "green cardamom pods" |
| `products/giftbox.jpg` | Spice gift box, 6 jars (Kandy Spice Co.) | Wooden box of spice jars, no visible brand label | "spice jars wooden box" |
| `products/masala.jpg` | Garam masala (Kandy Spice Co.) | Garam masala blend, no visible brand label | "spice blend powder spoon" |
| `products/turmeric.jpg` | Turmeric powder (Kandy Spice Co.) | Turmeric powder, no visible brand label | "turmeric powder" |
| `products/spicetea.jpg` | Ginger & spice tea blend (Kandy Spice Co.) | Spiced tea bags, no visible brand label | "spiced tea cup ginger" |
| `products/cloves.jpg` | Cloves, hand-picked (Kandy Spice Co.) | Whole cloves, no visible brand label | "whole cloves" |
| `products/shirt.jpg` | Handloom linen shirt (Galle Loom House) | Sand linen shirt on hanger, no visible brand label | "linen shirt hanger beige" |
| `products/dress.jpg` | Batik wrap dress (Mirissa Batik) | Indigo batik wrap dress, no visible brand label | "indigo wrap dress" |
| `products/sandals.jpg` | Hand-stitched leather sandals (Kandy Leatherworks) | Tan leather sandals, no visible brand label | "tan leather sandals" |
| `products/serum.jpg` | Gotu kola night serum (Lotus Skin Lab) | Amber dropper serum bottle, no visible brand label | "amber dropper bottle serum" |
| `products/soap.jpg` | Sandalwood bar soap (Herbal Ceylon) | Sandalwood soap bars, no visible brand label | "handmade soap bars" |
| `products/spf.jpg` | Tinted sunscreen SPF 50 (Lotus Skin Lab) | Sunscreen tube, no visible brand label | "sunscreen tube minimal" |
| `products/claypot.jpg` | Clay curry pot, medium (Molagoda Clay) | Terracotta curry pot, no visible brand label | "terracotta clay pot" |
| `products/lamp.jpg` | Rattan pendant lamp (Weligama Weave) | Woven rattan pendant lamp, no visible brand label | "rattan pendant lamp" |
| `products/sheets.jpg` | Cotton bedsheet set (Galle Loom House) | White cotton bedsheets, no visible brand label | "white cotton bedding" |
| `products/buds.jpg` | Wireless earbuds, ANC (Volt Lane) | Black wireless earbuds case, no visible brand label | "black wireless earbuds" |
| `products/power.jpg` | Power bank 20,000 mAh (Volt Lane) | Slim power bank, no visible brand label | "power bank minimal" |
| `products/cooker.jpg` | Rice cooker (HomeTech LK) | White rice cooker, no visible brand label | "white rice cooker" |
| `products/diapers.jpg` | Baby diapers, size M (Little Kumbuk) | Diaper pack, no visible brand label | "baby diapers stack" |
| `products/stacker.jpg` | Wooden stacking rings (Little Kumbuk) | Wooden stacking toy, no visible brand label | "wooden stacking toy" |
| `products/dogfood.jpg` | Adult dog food, chicken (Paws & Co.) | Bag of dry dog food, no visible brand label | "dry dog food bowl" |
| `products/yoga.jpg` | Yoga mat 6 mm (FitLanka) | Rolled terracotta yoga mat, no visible brand label | "rolled yoga mat terracotta" |

Total: 12 scenes and banners, 12 aisles, 42 products.
