import { Minus, Plus } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'

import { buttonVariants } from '@/components/ui/button'
import { pop } from '@/lib/motion'
import { cn } from '@/lib/utils'
import { useCart, useQtyInCart } from '@/store/cart'

interface QtyStepperProps {
  qty: number
  onDec: () => void
  onInc: () => void
  /** Name of the product, for the group label. */
  label?: string
  /** 54px tall, radius 12 (product page). */
  big?: boolean
  /** Green (in cart) or outline (choosing a quantity before adding). */
  tone?: 'green' | 'outline'
  /** Focus the + button when it mounts (after "Add" was pressed). */
  autoFocus?: boolean
  className?: string
}

/** Green − qty + pill. */
export function QtyStepper({ qty, onDec, onInc, label, big = false, tone = 'green', autoFocus, className }: QtyStepperProps) {
  const outline = tone === 'outline'
  const btn = cn(
    'grid cursor-pointer place-items-center transition-colors focus-visible:-outline-offset-4 disabled:cursor-not-allowed disabled:opacity-35',
    outline ? 'text-ink hover:bg-sunken' : 'text-white hover:bg-white/12 focus-visible:outline-white',
    big ? (outline ? 'h-[51px] w-[50px] rounded-[10px]' : 'size-[54px] rounded-xl') : 'h-[38px] w-[34px] rounded-full',
  )
  return (
    <span
      role="group"
      aria-label={label ? `Quantity of ${label}` : 'Quantity'}
      className={cn(
        'inline-flex items-center text-sm font-bold',
        outline ? 'border-[1.5px] border-line-2 bg-surface text-ink' : 'bg-green text-white',
        big ? 'h-[54px] rounded-xl' : 'h-[38px] rounded-full',
        !big && !outline && 'shadow-[0_6px_16px_rgb(31_106_70/0.3)]',
        className,
      )}
    >
      <button type="button" aria-label="Remove one" onClick={onDec} disabled={outline && qty <= 1} className={btn}>
        <Minus aria-hidden="true" className="size-3.5" />
      </button>
      <span aria-live="polite" className={cn('min-w-[18px] text-center tabular-nums', big && 'min-w-8 text-base')}>
        {qty}
      </span>
      <button type="button" aria-label="Add one" onClick={onInc} autoFocus={autoFocus} className={btn}>
        <Plus aria-hidden="true" className="size-3.5" />
      </button>
    </span>
  )
}

interface AddToCartButtonProps {
  productId: string
  name: string
  variant?: string
  className?: string
}

/** "Add" outline pill that morphs into the green stepper once the product is in the cart. */
export function AddToCartButton({ productId, name, variant, className }: AddToCartButtonProps) {
  const qty = useQtyInCart(productId, variant)
  const add = useCart((s) => s.add)
  const setQty = useCart((s) => s.setQty)
  // Keep keyboard focus on the control that replaces the one just pressed.
  const [focus, setFocus] = useState<'add' | 'stepper' | null>(null)

  return (
    <span className={cn('inline-flex min-h-[38px] items-center justify-end', className)}>
      <AnimatePresence mode="popLayout" initial={false}>
        {qty === 0 ? (
          <motion.button
            key="add"
            type="button"
            variants={pop}
            initial="hidden"
            animate="show"
            exit="exit"
            autoFocus={focus === 'add'}
            aria-label={`Add ${name} to cart`}
            onClick={() => {
              add(productId, 1, variant)
              setFocus('stepper')
            }}
            className={cn(buttonVariants({ variant: 'outline', size: 'sm' }), 'h-9 gap-1.5 rounded-full')}
          >
            <Plus aria-hidden="true" className="size-3.5" />
            Add
          </motion.button>
        ) : (
          <motion.span key="stepper" variants={pop} initial="hidden" animate="show" exit="exit" className="inline-flex">
            <QtyStepper
              qty={qty}
              label={name}
              autoFocus={focus === 'stepper'}
              onDec={() => {
                setQty(productId, qty - 1, variant)
                if (qty === 1) setFocus('add')
              }}
              onInc={() => add(productId, 1, variant)}
            />
          </motion.span>
        )}
      </AnimatePresence>
    </span>
  )
}
