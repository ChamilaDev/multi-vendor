// Pola demo catalogue. Copy to src/data/catalog.ts. Prices in LKR (whole rupees).
// Images live in public/images (see IMAGES.md). `tone` is the placeholder colour shown while a photo loads.

export type AisleId = 'groceries' | 'fresh' | 'fashion' | 'beauty' | 'home-living' | 'electronics' | 'baby-kids' | 'pharmacy' | 'pets' | 'sports' | 'books' | 'seafood';
export interface Vendor { id: string; name: string; initials: string; color: string; location: string; rating: number; sales: number; followers: number; verified: boolean; shipsWithinHours: number; story?: string }
export interface Product { id: string; slug: string; name: string; unit: string; vendorId: string; aisle: AisleId; sub?: string; price: number; was?: number; rating: number; reviews: number; image: string; imageAlt: string; tone: string; fresh?: boolean }

export const VENDORS: Vendor[] = [
  { id: 'pettah', name: "Pettah Wholesale Co.", initials: 'PW', color: '#9a5b06', location: "Pettah, Colombo 11", rating: 4.7, sales: 4740, followers: 1620, verified: true, shipsWithinHours: 48 },
  { id: 'gampaha', name: "Gampaha Greens", initials: 'GG', color: '#1f6a46', location: "Gampaha", rating: 4.7, sales: 3918, followers: 1374, verified: true, shipsWithinHours: 48 },
  { id: 'dimbula', name: "Dimbula Leaf", initials: 'DL', color: '#3f5a2a', location: "Dimbula", rating: 4.7, sales: 3644, followers: 1292, verified: true, shipsWithinHours: 48 },
  { id: 'negombo', name: "Negombo Catch", initials: 'NC', color: '#2747a8', location: "Negombo", rating: 4.7, sales: 3781, followers: 1333, verified: true, shipsWithinHours: 48 },
  { id: 'spice', name: "Kandy Spice Co.", initials: 'KS', color: '#b3361f', location: "Kandy", rating: 4.9, sales: 38200, followers: 18200, verified: true, shipsWithinHours: 24, story: "Third-generation spice millers in Kandy. Everything roasted and ground in small batches every week since 1987." },
  { id: 'kithul', name: "Sinharaja Kithul", initials: 'SK', color: '#5b3a1e', location: "Deniyaya", rating: 4.7, sales: 4192, followers: 1456, verified: true, shipsWithinHours: 48 },
  { id: 'nuwara', name: "Nuwara Dairy", initials: 'ND', color: '#3b6ea8', location: "Nuwara Eliya", rating: 4.7, sales: 3644, followers: 1292, verified: true, shipsWithinHours: 48 },
  { id: 'loom', name: "Galle Loom House", initials: 'GL', color: '#5b4a8a', location: "Galle", rating: 4.8, sales: 6940, followers: 5100, verified: true, shipsWithinHours: 48, story: "Handloom linen and cotton woven on wooden looms inside the old fort walls." },
  { id: 'batik', name: "Mirissa Batik", initials: 'MB', color: '#c2410c', location: "Mirissa", rating: 4.7, sales: 3781, followers: 1333, verified: true, shipsWithinHours: 48 },
  { id: 'leather', name: "Kandy Leatherworks", initials: 'KL', color: '#7c4a2a', location: "Kandy", rating: 4.7, sales: 4466, followers: 1538, verified: true, shipsWithinHours: 48 },
  { id: 'lotus', name: "Lotus Skin Lab", initials: 'LS', color: '#a8435f', location: "Colombo 07", rating: 4.8, sales: 21500, followers: 9400, verified: true, shipsWithinHours: 24, story: "Gentle skincare made with gotu kola, turmeric and sandalwood. Cruelty-free." },
  { id: 'herbal', name: "Herbal Ceylon", initials: 'HC', color: '#4d7c0f', location: "Kurunegala", rating: 4.7, sales: 3781, followers: 1333, verified: true, shipsWithinHours: 48 },
  { id: 'clay', name: "Molagoda Clay", initials: 'MC', color: '#9c4a22', location: "Molagoda, Kegalle", rating: 4.9, sales: 9310, followers: 3300, verified: true, shipsWithinHours: 72, story: "Curry pots, water jugs and planters, shaped and fired by hand." },
  { id: 'weave', name: "Weligama Weave", initials: 'WW', color: '#8a6d2f', location: "Weligama", rating: 4.7, sales: 3918, followers: 1374, verified: true, shipsWithinHours: 48 },
  { id: 'volt', name: "Volt Lane", initials: 'VL', color: '#17150f', location: "Colombo 03", rating: 4.7, sales: 3233, followers: 1169, verified: true, shipsWithinHours: 48 },
  { id: 'hometech', name: "HomeTech LK", initials: 'HT', color: '#475569', location: "Colombo 10", rating: 4.7, sales: 3507, followers: 1251, verified: true, shipsWithinHours: 48 },
  { id: 'kumbuk', name: "Little Kumbuk", initials: 'LK', color: '#0f766e', location: "Colombo 05", rating: 4.7, sales: 3781, followers: 1333, verified: true, shipsWithinHours: 48 },
  { id: 'paws', name: "Paws & Co.", initials: 'PC', color: '#a16207', location: "Nugegoda", rating: 4.7, sales: 3370, followers: 1210, verified: true, shipsWithinHours: 48 },
  { id: 'fit', name: "FitLanka", initials: 'FL', color: '#be123c', location: "Rajagiriya", rating: 4.7, sales: 3096, followers: 1128, verified: true, shipsWithinHours: 48 },
  { id: 'ink', name: "Ink & Leaf", initials: 'IL', color: '#334155', location: "Maharagama", rating: 4.7, sales: 3370, followers: 1210, verified: true, shipsWithinHours: 48 },
];

export const TONES = {"fresh": "#dde6cf", "grocery": "#eedfc2", "fish": "#d5e0ea", "fashion": "#e7dccf", "beauty": "#f0dad6", "home": "#e5dccb", "tech": "#dbdad4", "baby": "#d6e9e3", "pets": "#ebe0c6", "sport": "#efd8d0", "books": "#dfe1e6"} as const;

export const PRODUCTS: Product[] = [
  { id: 'onion', slug: 'big-red-onions', name: "Big red onions", unit: "1 kg", vendorId: 'pettah', aisle: 'groceries', sub: 'vegetables', price: 420, was: 480, rating: 4.6, reviews: 1284, image: '/images/products/onion.jpg', imageAlt: "Red onions in a jute sack", tone: '#dde6cf', fresh: true },
  { id: 'rice', slug: 'keeri-samba-rice', name: "Keeri samba rice", unit: "5 kg", vendorId: 'pettah', aisle: 'groceries', sub: 'rice-grains', price: 1690, rating: 4.8, reviews: 2310, image: '/images/products/rice.jpg', imageAlt: "Keeri samba rice grains", tone: '#eedfc2' },
  { id: 'tea', slug: 'dimbula-bop-black-tea', name: "Dimbula BOP black tea", unit: "400 g", vendorId: 'dimbula', aisle: 'groceries', sub: 'tea-coffee', price: 1150, was: 1290, rating: 4.9, reviews: 864, image: '/images/products/tea.jpg', imageAlt: "Loose leaf ceylon tea", tone: '#eedfc2' },
  { id: 'kingcoco', slug: 'king-coconut-organic', name: "King coconut, organic", unit: "3 pack", vendorId: 'gampaha', aisle: 'groceries', sub: 'fruit', price: 450, rating: 4.7, reviews: 512, image: '/images/products/kingcoco.jpg', imageAlt: "Orange king coconuts", tone: '#dde6cf', fresh: true },
  { id: 'seer', slug: 'seer-fish-steaks', name: "Seer fish, steaks", unit: "500 g", vendorId: 'negombo', aisle: 'groceries', sub: 'fish-seafood', price: 2350, rating: 4.5, reviews: 233, image: '/images/products/seer.jpg', imageAlt: "Seer fish steaks on ice", tone: '#d5e0ea', fresh: true },
  { id: 'banana', slug: 'ambul-bananas', name: "Ambul bananas", unit: "1 kg", vendorId: 'gampaha', aisle: 'groceries', sub: 'fruit', price: 380, rating: 4.6, reviews: 940, image: '/images/products/banana.jpg', imageAlt: "Bunch of ambul bananas", tone: '#dde6cf', fresh: true },
  { id: 'curry', slug: 'roasted-curry-powder', name: "Roasted curry powder", unit: "250 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 690, rating: 4.9, reviews: 1702, image: '/images/products/curry.jpg', imageAlt: "Dark roasted curry powder", tone: '#eedfc2' },
  { id: 'kithul', slug: 'pure-kithul-treacle', name: "Pure kithul treacle", unit: "750 ml", vendorId: 'kithul', aisle: 'groceries', sub: 'oils-sweeteners', price: 1480, was: 1650, rating: 4.8, reviews: 421, image: '/images/products/kithul.jpg', imageAlt: "Kithul treacle in glass bottle", tone: '#eedfc2' },
  { id: 'milk', slug: 'fresh-full-cream-milk', name: "Fresh full-cream milk", unit: "1 L", vendorId: 'nuwara', aisle: 'groceries', sub: 'dairy-eggs', price: 520, rating: 4.7, reviews: 655, image: '/images/products/milk.jpg', imageAlt: "Milk bottle", tone: '#dde6cf', fresh: true },
  { id: 'carrot', slug: 'nuwara-eliya-carrots', name: "Nuwara Eliya carrots", unit: "500 g", vendorId: 'gampaha', aisle: 'groceries', sub: 'vegetables', price: 290, was: 340, rating: 4.5, reviews: 377, image: '/images/products/carrot.jpg', imageAlt: "Fresh carrots with tops", tone: '#dde6cf', fresh: true },
  { id: 'eggs', slug: 'free-range-eggs', name: "Free-range eggs", unit: "10 pack", vendorId: 'gampaha', aisle: 'groceries', sub: 'dairy-eggs', price: 640, rating: 4.8, reviews: 1033, image: '/images/products/eggs.jpg', imageAlt: "Brown eggs in carton", tone: '#dde6cf', fresh: true },
  { id: 'pineapple', slug: 'kurunegala-pineapple', name: "Kurunegala pineapple", unit: "1 pc", vendorId: 'gampaha', aisle: 'groceries', sub: 'fruit', price: 460, rating: 4.4, reviews: 198, image: '/images/products/pineapple.jpg', imageAlt: "Whole pineapple", tone: '#dde6cf', fresh: true },
  { id: 'dhal', slug: 'mysore-dhal', name: "Mysore dhal", unit: "1 kg", vendorId: 'pettah', aisle: 'groceries', sub: 'rice-grains', price: 560, rating: 4.7, reviews: 1490, image: '/images/products/dhal.jpg', imageAlt: "Red lentils in bowl", tone: '#eedfc2' },
  { id: 'cocooil', slug: 'virgin-coconut-oil-cold-pressed', name: "Virgin coconut oil, cold pressed", unit: "500 ml", vendorId: 'gampaha', aisle: 'groceries', sub: 'oils-sweeteners', price: 1290, was: 1450, rating: 4.8, reviews: 688, image: '/images/products/cocooil.jpg', imageAlt: "Coconut oil jar", tone: '#eedfc2' },
  { id: 'limes', slug: 'limes', name: "Limes", unit: "250 g", vendorId: 'gampaha', aisle: 'groceries', sub: 'vegetables', price: 210, rating: 4.3, reviews: 402, image: '/images/products/limes.jpg', imageAlt: "Green limes", tone: '#dde6cf', fresh: true },
  { id: 'prawns', slug: 'lagoon-prawns-cleaned', name: "Lagoon prawns, cleaned", unit: "500 g", vendorId: 'negombo', aisle: 'groceries', sub: 'fish-seafood', price: 2900, rating: 4.6, reviews: 189, image: '/images/products/prawns.jpg', imageAlt: "Raw prawns on ice", tone: '#d5e0ea', fresh: true },
  { id: 'cinnamon', slug: 'ceylon-cinnamon-quills-alba', name: "Ceylon cinnamon quills, Alba", unit: "100 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 980, was: 1100, rating: 4.9, reviews: 811, image: '/images/products/cinnamon.jpg', imageAlt: "Cinnamon quills tied with string", tone: '#eedfc2' },
  { id: 'kurakkan', slug: 'kurakkan-flour', name: "Kurakkan flour", unit: "1 kg", vendorId: 'pettah', aisle: 'groceries', sub: 'rice-grains', price: 640, rating: 4.5, reviews: 233, image: '/images/products/kurakkan.jpg', imageAlt: "Finger millet flour", tone: '#eedfc2' },
  { id: 'chilli', slug: 'chilli-powder-extra-hot', name: "Chilli powder, extra hot", unit: "250 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 540, rating: 4.8, reviews: 1206, image: '/images/products/chilli.jpg', imageAlt: "Red chilli powder", tone: '#eedfc2' },
  { id: 'pepper', slug: 'black-pepper-whole', name: "Black pepper, whole", unit: "200 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 1180, rating: 4.9, reviews: 655, image: '/images/products/pepper.jpg', imageAlt: "Black peppercorns", tone: '#eedfc2' },
  { id: 'cardamom', slug: 'green-cardamom-pods', name: "Green cardamom pods", unit: "50 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 1350, was: 1500, rating: 4.8, reviews: 402, image: '/images/products/cardamom.jpg', imageAlt: "Green cardamom pods", tone: '#eedfc2' },
  { id: 'giftbox', slug: 'spice-gift-box-6-jars', name: "Spice gift box, 6 jars", unit: "Wooden box", vendorId: 'spice', aisle: 'groceries', sub: 'gift-boxes', price: 4950, rating: 4.9, reviews: 219, image: '/images/products/giftbox.jpg', imageAlt: "Wooden box of spice jars", tone: '#eedfc2' },
  { id: 'masala', slug: 'garam-masala', name: "Garam masala", unit: "100 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 620, rating: 4.7, reviews: 532, image: '/images/products/masala.jpg', imageAlt: "Garam masala blend", tone: '#eedfc2' },
  { id: 'turmeric', slug: 'turmeric-powder', name: "Turmeric powder", unit: "250 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 590, was: 690, rating: 4.8, reviews: 887, image: '/images/products/turmeric.jpg', imageAlt: "Turmeric powder", tone: '#eedfc2' },
  { id: 'spicetea', slug: 'ginger-spice-tea-blend', name: "Ginger & spice tea blend", unit: "20 bags", vendorId: 'spice', aisle: 'groceries', sub: 'tea-coffee', price: 890, rating: 4.6, reviews: 311, image: '/images/products/spicetea.jpg', imageAlt: "Spiced tea bags", tone: '#eedfc2' },
  { id: 'cloves', slug: 'cloves-hand-picked', name: "Cloves, hand-picked", unit: "50 g", vendorId: 'spice', aisle: 'groceries', sub: 'spices', price: 780, rating: 4.8, reviews: 274, image: '/images/products/cloves.jpg', imageAlt: "Whole cloves", tone: '#eedfc2' },
  { id: 'shirt', slug: 'handloom-linen-shirt', name: "Handloom linen shirt", unit: "Sand \u00b7 S\u2013XXL", vendorId: 'loom', aisle: 'fashion', price: 6900, was: 8500, rating: 4.7, reviews: 318, image: '/images/products/shirt.jpg', imageAlt: "Sand linen shirt on hanger", tone: '#e7dccf' },
  { id: 'dress', slug: 'batik-wrap-dress', name: "Batik wrap dress", unit: "Indigo \u00b7 XS\u2013XL", vendorId: 'batik', aisle: 'fashion', price: 9450, rating: 4.8, reviews: 142, image: '/images/products/dress.jpg', imageAlt: "Indigo batik wrap dress", tone: '#e7dccf' },
  { id: 'sandals', slug: 'hand-stitched-leather-sandals', name: "Hand-stitched leather sandals", unit: "Tan \u00b7 36\u201345", vendorId: 'leather', aisle: 'fashion', price: 5200, rating: 4.6, reviews: 207, image: '/images/products/sandals.jpg', imageAlt: "Tan leather sandals", tone: '#e7dccf' },
  { id: 'serum', slug: 'gotu-kola-night-serum', name: "Gotu kola night serum", unit: "30 ml", vendorId: 'lotus', aisle: 'beauty', price: 3450, was: 3950, rating: 4.8, reviews: 1288, image: '/images/products/serum.jpg', imageAlt: "Amber dropper serum bottle", tone: '#f0dad6' },
  { id: 'soap', slug: 'sandalwood-bar-soap', name: "Sandalwood bar soap", unit: "3 \u00d7 100 g", vendorId: 'herbal', aisle: 'beauty', price: 890, rating: 4.6, reviews: 742, image: '/images/products/soap.jpg', imageAlt: "Sandalwood soap bars", tone: '#f0dad6' },
  { id: 'spf', slug: 'tinted-sunscreen-spf-50', name: "Tinted sunscreen SPF 50", unit: "50 ml", vendorId: 'lotus', aisle: 'beauty', price: 2990, rating: 4.7, reviews: 903, image: '/images/products/spf.jpg', imageAlt: "Sunscreen tube", tone: '#f0dad6' },
  { id: 'claypot', slug: 'clay-curry-pot-medium', name: "Clay curry pot, medium", unit: "1.5 L", vendorId: 'clay', aisle: 'home-living', price: 1850, rating: 4.9, reviews: 266, image: '/images/products/claypot.jpg', imageAlt: "Terracotta curry pot", tone: '#e5dccb' },
  { id: 'lamp', slug: 'rattan-pendant-lamp', name: "Rattan pendant lamp", unit: "45 cm", vendorId: 'weave', aisle: 'home-living', price: 7800, was: 9200, rating: 4.7, reviews: 96, image: '/images/products/lamp.jpg', imageAlt: "Woven rattan pendant lamp", tone: '#e5dccb' },
  { id: 'sheets', slug: 'cotton-bedsheet-set', name: "Cotton bedsheet set", unit: "Queen \u00b7 4 pc", vendorId: 'loom', aisle: 'home-living', price: 8200, rating: 4.5, reviews: 151, image: '/images/products/sheets.jpg', imageAlt: "White cotton bedsheets", tone: '#e5dccb' },
  { id: 'buds', slug: 'wireless-earbuds-anc', name: "Wireless earbuds, ANC", unit: "Black", vendorId: 'volt', aisle: 'electronics', price: 12900, was: 15500, rating: 4.4, reviews: 588, image: '/images/products/buds.jpg', imageAlt: "Black wireless earbuds case", tone: '#dbdad4' },
  { id: 'power', slug: 'power-bank-20-000-mah', name: "Power bank 20,000 mAh", unit: "USB-C PD", vendorId: 'volt', aisle: 'electronics', price: 7450, rating: 4.6, reviews: 1120, image: '/images/products/power.jpg', imageAlt: "Slim power bank", tone: '#dbdad4' },
  { id: 'cooker', slug: 'rice-cooker', name: "Rice cooker", unit: "1.8 L", vendorId: 'hometech', aisle: 'electronics', price: 14900, was: 16900, rating: 4.5, reviews: 476, image: '/images/products/cooker.jpg', imageAlt: "White rice cooker", tone: '#dbdad4' },
  { id: 'diapers', slug: 'baby-diapers-size-m', name: "Baby diapers, size M", unit: "64 pack", vendorId: 'kumbuk', aisle: 'baby-kids', price: 5680, rating: 4.8, reviews: 2041, image: '/images/products/diapers.jpg', imageAlt: "Diaper pack", tone: '#d6e9e3' },
  { id: 'stacker', slug: 'wooden-stacking-rings', name: "Wooden stacking rings", unit: "12 m+", vendorId: 'kumbuk', aisle: 'baby-kids', price: 2400, rating: 4.9, reviews: 133, image: '/images/products/stacker.jpg', imageAlt: "Wooden stacking toy", tone: '#d6e9e3' },
  { id: 'dogfood', slug: 'adult-dog-food-chicken', name: "Adult dog food, chicken", unit: "3 kg", vendorId: 'paws', aisle: 'pets', price: 4750, rating: 4.6, reviews: 389, image: '/images/products/dogfood.jpg', imageAlt: "Bag of dry dog food", tone: '#ebe0c6' },
  { id: 'yoga', slug: 'yoga-mat-6-mm', name: "Yoga mat 6 mm", unit: "Terracotta", vendorId: 'fit', aisle: 'sports', price: 3900, was: 4600, rating: 4.5, reviews: 274, image: '/images/products/yoga.jpg', imageAlt: "Rolled terracotta yoga mat", tone: '#efd8d0' },
];

export const AISLES: { id: AisleId; number: string; name: string; productCount: number; image: string; imageAlt: string; tone: string }[] = [
  { id: 'groceries', number: '01', name: "Groceries", productCount: 14200, image: '/images/aisles/groceries.jpg', imageAlt: "Pantry shelf with jars and sacks", tone: '#eedfc2' },
  { id: 'fresh', number: '02', name: "Fresh", productCount: 3860, image: '/images/aisles/fresh.jpg', imageAlt: "Vegetables at a market stall", tone: '#dde6cf' },
  { id: 'fashion', number: '03', name: "Fashion", productCount: 41900, image: '/images/aisles/fashion.jpg', imageAlt: "Folded batik fabrics", tone: '#e7dccf' },
  { id: 'beauty', number: '04', name: "Beauty", productCount: 18300, image: '/images/aisles/beauty.jpg', imageAlt: "Skincare bottles on stone", tone: '#f0dad6' },
  { id: 'home-living', number: '05', name: "Home & Living", productCount: 22750, image: '/images/aisles/home-living.jpg', imageAlt: "Clay pots and cane baskets", tone: '#e5dccb' },
  { id: 'electronics', number: '06', name: "Electronics", productCount: 9410, image: '/images/aisles/electronics.jpg', imageAlt: "Headphones on a desk", tone: '#dbdad4' },
  { id: 'baby-kids', number: '07', name: "Baby & Kids", productCount: 7080, image: '/images/aisles/baby-kids.jpg', imageAlt: "Wooden toys", tone: '#d6e9e3' },
  { id: 'pharmacy', number: '08', name: "Pharmacy", productCount: 4120, image: '/images/aisles/pharmacy.jpg', imageAlt: "Vitamins and first aid", tone: '#d5e0ea' },
  { id: 'pets', number: '09', name: "Pets", productCount: 2640, image: '/images/aisles/pets.jpg', imageAlt: "Dog with a bowl", tone: '#ebe0c6' },
  { id: 'sports', number: '10', name: "Sports", productCount: 5330, image: '/images/aisles/sports.jpg', imageAlt: "Cricket bat and ball on grass", tone: '#efd8d0' },
  { id: 'books', number: '11', name: "Books", productCount: 11900, image: '/images/aisles/books.jpg', imageAlt: "Stack of books", tone: '#dfe1e6' },
  { id: 'seafood', number: '12', name: "Seafood", productCount: 640, image: '/images/aisles/seafood.jpg', imageAlt: "Fishing boat catch", tone: '#d5e0ea' },
];

/** Sub-categories for the Groceries & Fresh aisle page (/aisle/groceries). Products link via `sub`. */
export const SUBCATEGORIES: Record<string, { id: string; name: string; count: number }[]> = {
  groceries: [
    { id: 'vegetables', name: 'Vegetables', count: 612 }, { id: 'fruit', name: 'Fruit', count: 388 }, { id: 'rice-grains', name: 'Rice & grains', count: 421 },
    { id: 'spices', name: 'Spices', count: 506 }, { id: 'tea-coffee', name: 'Tea & coffee', count: 297 }, { id: 'dairy-eggs', name: 'Dairy & eggs', count: 184 },
    { id: 'fish-seafood', name: 'Fish & seafood', count: 143 }, { id: 'oils-sweeteners', name: 'Oils & sweeteners', count: 219 },
  ],
};

/** Deals of the day: product id, % claimed and units left. Deals end at midnight local time. */
export const DEALS = [
  { productId: 'buds', claimed: 62, left: 38 }, { productId: 'lamp', claimed: 48, left: 12 }, { productId: 'shirt', claimed: 71, left: 27 },
  { productId: 'serum', claimed: 84, left: 41 }, { productId: 'cooker', claimed: 39, left: 19 },
];

/** The cart a returning shopper (Ruwani Fernando) starts with. Total Rs 14,440 → free delivery. */
export const DEMO_CART: { productId: string; qty: number; variant?: string }[] = [
  { productId: 'curry', qty: 2 }, { productId: 'cinnamon', qty: 1 }, { productId: 'shirt', qty: 1, variant: 'Sand · L' },
  { productId: 'serum', qty: 1 }, { productId: 'kingcoco', qty: 1 }, { productId: 'eggs', qty: 2 },
];
export const SAVED_FOR_LATER = ['spf', 'lamp'];

export const SHOPPER = {
  name: 'Ruwani Fernando',
  addresses: [
    { id: 'home', label: 'Home', phone: '077 314 5528', line: '42/3 Elvitigala Mawatha, Colombo 05' },
    { id: 'office', label: 'Office', phone: '077 314 5528', line: 'Level 6, 100 Bauddhaloka Mawatha, Colombo 04' },
  ],
};

export const DELIVERY = { freeOver: 5000, fee: 350, expressFee: 450, freshCutoff: '2 pm', freshSlot: '5–7 pm', boxDay: 'Friday, 11 Dec' };
export const COUPONS: Record<string, { amount: number; label: string }> = { POLA300: { amount: 300, label: 'Rs 300 off' } };

/** Product detail demo: the linen shirt. */
export const SHIRT_DETAIL = {
  productId: 'shirt',
  colors: [{ name: 'Sand', hex: '#d9c7a6' }, { name: 'Indigo', hex: '#33406b' }, { name: 'Off-white', hex: '#efe9dc' }, { name: 'Olive', hex: '#6f7148' }],
  sizes: [{ name: 'S', stock: 6 }, { name: 'M', stock: 2 }, { name: 'L', stock: 14 }, { name: 'XL', stock: 9 }, { name: 'XXL', stock: 0 }],
  gallery: ['/images/products/shirt.jpg', '/images/products/shirt-worn.jpg', '/images/products/shirt-weave.jpg', '/images/products/shirt-buttons.jpg', '/images/scenes/weaver-loom.jpg'],
  reviewDistribution: { 5: 242, 4: 51, 3: 15, 2: 6, 1: 4 }, // 318 reviews, 4.7 average
  bundle: ['shirt', 'sandals', 'soap'],
};

/** Order tracking demo: order PL-26-41873 arrives in two parts. */
export const DEMO_ORDER = {
  number: 'PL-26-41873', placed: 'Today 11:42 am', total: 14440, paidBy: 'Card',
  freshShipment: { vendorId: 'gampaha', rider: 'Nuwan', vehicle: 'Bike · CAB-4418', etaMinutes: 28, slot: '5–7 pm' },
  boxShipment: { day: 'Friday, 11 Dec', legs: [
    { vendorId: 'spice', status: 'Handed to courier', progress: 100, detail: 'Kandy · picked up 1:30 pm' },
    { vendorId: 'loom', status: 'Handed to courier', progress: 100, detail: 'Galle · picked up 2:10 pm' },
    { vendorId: 'lotus', status: 'Packing now', progress: 55, detail: 'Colombo 07 · pickup by 6 pm' },
  ] },
};

/** Seller centre demo (Kandy Spice Co., owner Sachini Bandara). These numbers add up. */
export const SELLER = {
  vendorId: 'spice', owner: 'Sachini Bandara',
  week: [
    { day: 'Mon', revenue: 58400, orders: 26 }, { day: 'Tue', revenue: 61200, orders: 28 }, { day: 'Wed', revenue: 66900, orders: 30 },
    { day: 'Thu', revenue: 72300, orders: 33 }, { day: 'Fri', revenue: 69800, orders: 31 }, { day: 'Sat', revenue: 84600, orders: 36 }, { day: 'Sun', revenue: 73000, orders: 30 },
  ], // Σ revenue 486,200 · Σ orders 214
  payout: { date: 'Mon 14 Dec', sales: 486200, feeRate: 0.08, fee: 38896, deliveryShare: 30384, refunds: 4140, net: 412780, bank: 'Commercial Bank ···· 2219' },
  toShip: 12, pickupTime: '6:00 pm',
  lowStock: [{ name: 'Cardamom pods 50 g', left: 3 }, { name: 'Spice gift box', left: 5 }, { name: 'Cloves 50 g', left: 6 }, { name: 'Black pepper 200 g', left: 8 }],
  bestSellers: [{ name: 'Roasted curry powder', sold: 96 }, { name: 'Chilli powder', sold: 71 }, { name: 'Ceylon cinnamon', sold: 48 }, { name: 'Spice gift box', sold: 31 }, { name: 'Turmeric powder', sold: 27 }],
};

export const formatRs = (n: number) => 'Rs ' + n.toLocaleString('en-US');
