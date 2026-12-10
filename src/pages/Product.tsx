import { useParams } from 'react-router-dom'

import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function Product() {
  const { slug = '' } = useParams()
  return <PagePlaceholder kicker={`Product · ${slug}`} title="Product" reference="Product.dc.html" />
}
