/**
 * "Good to know" filter chips on the aisle pages, and the products each one applies to.
 * Demo data: chosen from the product names and shops in catalog.ts.
 */
export const GOOD_TO_KNOW: { id: string; label: string; ids: string[] }[] = [
  { id: 'organic', label: 'Organic', ids: ['kingcoco', 'cocooil', 'kithul', 'banana', 'carrot', 'limes', 'pineapple', 'tea'] },
  { id: 'local', label: 'Local farm', ids: ['kingcoco', 'banana', 'carrot', 'eggs', 'pineapple', 'limes', 'cocooil', 'milk', 'onion'] },
  {
    id: 'vegan',
    label: 'Vegan',
    ids: ['onion', 'rice', 'tea', 'kingcoco', 'banana', 'curry', 'kithul', 'carrot', 'pineapple', 'dhal', 'cocooil', 'limes', 'cinnamon', 'kurakkan', 'chilli', 'pepper', 'cardamom', 'masala', 'turmeric', 'spicetea', 'cloves', 'giftbox'],
  },
  {
    id: 'gluten-free',
    label: 'Gluten free',
    ids: ['rice', 'dhal', 'kurakkan', 'curry', 'cinnamon', 'chilli', 'pepper', 'cardamom', 'turmeric', 'cloves', 'eggs', 'milk', 'seer', 'prawns'],
  },
  { id: 'plastic-free', label: 'Plastic-free pack', ids: ['kithul', 'cocooil', 'giftbox', 'milk', 'cinnamon', 'tea', 'rice'] },
]
