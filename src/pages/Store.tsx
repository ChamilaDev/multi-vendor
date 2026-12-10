import { useParams } from 'react-router-dom'

import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function Store() {
  const { id = '' } = useParams()
  return <PagePlaceholder kicker={`Shop · ${id}`} title="Shop" reference="Store.dc.html" />
}
