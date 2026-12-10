import { Link } from 'react-router-dom'

import { PagePlaceholder } from '@/components/layout/PagePlaceholder'
import { Button } from '@/components/ui/button'

export default function NotFound() {
  return (
    <PagePlaceholder kicker="Error 404" title="This aisle doesn’t exist.">
      <Button asChild>
        <Link to="/">Back to the market</Link>
      </Button>
    </PagePlaceholder>
  )
}
