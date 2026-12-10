import type { AisleId } from './catalog'

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[̀-ͯ’']/g, '')
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

/** "All aisles" mega menu: sub-categories and the week's promo per aisle (from reference/Main.dc.html). */
export const MEGA: { id: AisleId; title: string; subs: string[]; promo: string }[] = [
  {
    id: 'groceries',
    title: 'Groceries',
    subs: ['Rice & grains', 'Spices & curry powders', 'Tea & coffee', 'Biscuits & snacks', 'Oils & ghee', 'Canned & instant', 'Beverages', 'Household cleaning'],
    promo: 'Pantry restock: 2 for 1 on Kandy Spice Co. blends',
  },
  { id: 'fresh', title: 'Fresh', subs: ['Vegetables', 'Fruits', 'Fish & seafood', 'Meat & poultry', 'Eggs & dairy', 'Bakery'], promo: 'Order by 2 pm, at your door by 7 pm in Colombo' },
  { id: 'fashion', title: 'Fashion', subs: ['Women', 'Men', 'Sarees & ethnic wear', 'Shoes', 'Bags', 'Watches & jewellery'], promo: 'Handloom week: up to 25% off Galle Loom House' },
  { id: 'beauty', title: 'Beauty', subs: ['Skincare', 'Makeup', 'Hair care', 'Fragrance', 'Herbal & Ayurveda', 'Men’s grooming'], promo: 'Free gift over Rs 6,000 at Lotus Skin Lab' },
  { id: 'home-living', title: 'Home & Living', subs: ['Kitchen & dining', 'Bedding & bath', 'Furniture', 'Décor', 'Lighting', 'Storage'], promo: 'Clay, rattan and cane from village makers' },
  { id: 'electronics', title: 'Electronics', subs: ['Phones', 'Laptops', 'Audio', 'TV & home', 'Kitchen appliances', 'Accessories'], promo: 'Pay in 3 with no interest on orders over Rs 10,000' },
  { id: 'baby-kids', title: 'Baby & Kids', subs: ['Diapers & wipes', 'Feeding', 'Toys', 'Kids’ clothing', 'Back to school'], promo: 'Bulk diapers: subscribe and save 10%' },
]

/** Aisle links in the header nav, in order. */
export const NAV_AISLES: { id: AisleId; label: string }[] = [
  { id: 'groceries', label: 'Groceries' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'home-living', label: 'Home & Living' },
  { id: 'electronics', label: 'Electronics' },
  { id: 'baby-kids', label: 'Baby & Kids' },
  { id: 'pharmacy', label: 'Pharmacy' },
  { id: 'pets', label: 'Pets' },
]

/** Options of the search bar's aisle select. */
export const SEARCH_AISLES: { id: AisleId | ''; label: string }[] = [
  { id: '', label: 'All aisles' },
  { id: 'groceries', label: 'Groceries' },
  { id: 'fresh', label: 'Fresh' },
  { id: 'fashion', label: 'Fashion' },
  { id: 'beauty', label: 'Beauty' },
  { id: 'home-living', label: 'Home' },
  { id: 'electronics', label: 'Electronics' },
]
