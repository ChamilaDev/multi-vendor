import { ArrowRight } from 'lucide-react'
import { motion } from 'motion/react'
import { Link } from 'react-router-dom'

import { buttonVariants } from '@/components/ui/button'
import { Kicker } from '@/components/ui/kicker'
import { rise } from '@/lib/motion'
import { cn } from '@/lib/utils'

/** 404: unknown routes, aisles and product slugs. */
export default function NotFound({ title = 'This aisle doesn’t exist.', body = 'The page may have moved, or the product sold out for good.' }: { title?: string; body?: string }) {
  return (
    <motion.div variants={rise} initial="hidden" animate="show" custom={0} className="wrap flex flex-col items-start gap-4 py-20 md:py-28">
      <Kicker>Error 404</Kicker>
      <h1 className="text-d2 max-w-2xl">{title}</h1>
      <p className="max-w-xl text-ink-2">{body}</p>
      <div className="mt-2 flex flex-wrap gap-2.5">
        <Link to="/" className={buttonVariants()}>
          Back to the market
          <ArrowRight aria-hidden="true" className="size-4" />
        </Link>
        <Link to="/aisle/groceries" className={cn(buttonVariants({ variant: 'outline' }))}>
          Browse groceries
        </Link>
      </div>
    </motion.div>
  )
}
