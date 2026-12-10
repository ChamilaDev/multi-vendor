import { Check } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { toast } from 'sonner'

import { Button } from '@/components/ui/button'
import type { ShopCoupon } from '@/data/shops'
import { pop } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useWishlist } from '@/store/wishlist'

/** Dashed ticket: big amount on a stub, title and condition, Collect → Collected (kept in the wishlist store). */
export function CouponTicket({ coupon, shop }: { coupon: ShopCoupon; shop: string }) {
  const got = useWishlist((s) => s.coupons.includes(coupon.id))
  const collect = useWishlist((s) => s.collectCoupon)

  return (
    <div
      className={cn(
        'flex items-center overflow-hidden rounded-[14px] border-[1.5px] border-dashed bg-surface transition-colors duration-300',
        got ? 'border-green' : 'border-line-2',
      )}
    >
      <div
        className={cn(
          'flex min-w-[92px] flex-col justify-center gap-0.5 self-stretch border-r-[1.5px] border-dashed border-line-2 px-3.5 py-4 sm:min-w-[120px] sm:px-[18px] transition-colors duration-300',
          got ? 'bg-green-soft text-green' : 'bg-red-soft text-red',
        )}
      >
        <span className="price text-[22px] leading-none whitespace-nowrap sm:text-[26px]">{coupon.big}</span>
        <span className="text-xs text-ink-3">{coupon.small}</span>
      </div>
      <div className="flex min-w-0 flex-1 flex-col gap-1 px-3 py-3.5 sm:px-4">
        <b className="text-sm">{coupon.title}</b>
        <span className="text-xs text-ink-3">{coupon.condition}</span>
      </div>
      <Button
        size="sm"
        variant={got ? 'outline' : 'ink'}
        aria-pressed={got}
        aria-label={got ? `${coupon.title} collected` : `Collect ${coupon.title.toLowerCase()}: ${coupon.big} ${coupon.small}`}
        className="mr-3 min-w-[88px] sm:mr-3.5 sm:min-w-[96px]"
        onClick={() => {
          if (got) return
          collect(coupon.id)
          toast.success(`${coupon.big} ${coupon.small} collected`, { description: `Applied at checkout on ${shop} items.` })
        }}
      >
        <AnimatePresence mode="wait" initial={false}>
          <motion.span key={got ? 'got' : 'collect'} variants={pop} initial="hidden" animate="show" exit="exit" className="inline-flex items-center gap-1.5">
            {got && <Check aria-hidden="true" className="size-4 text-green" />}
            {got ? 'Collected' : 'Collect'}
          </motion.span>
        </AnimatePresence>
      </Button>
    </div>
  )
}
