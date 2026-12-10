import { Heart } from 'lucide-react'
import { motion } from 'motion/react'

import { cn } from '@/lib/utils'
import { useWishlist } from '@/store/wishlist'

interface WishButtonProps {
  productId: string
  name: string
  className?: string
}

/** 34px round heart; fills red when the product is saved. */
export function WishButton({ productId, name, className }: WishButtonProps) {
  const saved = useWishlist((s) => s.products.includes(productId))
  const toggle = useWishlist((s) => s.toggleProduct)

  return (
    <button
      type="button"
      aria-pressed={saved}
      aria-label={`Save ${name}`}
      onClick={() => toggle(productId)}
      className={cn(
        'grid size-[34px] cursor-pointer place-items-center rounded-full bg-surface shadow-[0_2px_6px_rgb(23_21_15/0.1)] transition-transform duration-200 hover:scale-[1.08]',
        saved ? 'text-red' : 'text-ink-2',
        className,
      )}
    >
      <motion.span
        key={saved ? 'on' : 'off'}
        initial={{ scale: saved ? 0.6 : 1 }}
        animate={{ scale: 1 }}
        transition={{ type: 'spring', stiffness: 500, damping: 15 }}
        className="grid"
      >
        <Heart aria-hidden="true" className={cn('size-4', saved && 'fill-current')} />
      </motion.span>
    </button>
  )
}
