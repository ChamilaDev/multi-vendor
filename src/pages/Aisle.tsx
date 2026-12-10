import { useParams } from 'react-router-dom'

import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function Aisle() {
  const { id = '' } = useParams()
  return <PagePlaceholder kicker={`Aisle · ${id}`} title="Aisle" reference="Category.dc.html" />
}
