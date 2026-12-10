import { useSearchParams } from 'react-router-dom'

import { PagePlaceholder } from '@/components/layout/PagePlaceholder'

export default function Search() {
  const [params] = useSearchParams()
  const q = params.get('q') ?? ''
  return <PagePlaceholder kicker="Search" title={q ? `Results for “${q}”` : 'Search'} reference="Category.dc.html" />
}
