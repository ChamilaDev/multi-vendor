import { Link } from 'react-router-dom'

import type { Vendor } from '@/data/catalog'
import { vendorById } from '@/lib/selectors'
import { cn } from '@/lib/utils'

/** Coloured square with the shop's initials. */
export function VendorDot({ vendor, size = 16, className }: { vendor: Vendor; size?: number; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cn('grid shrink-0 place-items-center font-extrabold leading-none text-white', className)}
      style={{
        backgroundColor: vendor.color,
        width: size,
        height: size,
        borderRadius: Math.round(size / 4),
        fontSize: Math.max(9, Math.round(size * 0.56)),
      }}
    >
      {vendor.initials}
    </span>
  )
}

interface VendorBadgeProps {
  vendorId: string
  /** Link the badge to the shop page. */
  link?: boolean
  className?: string
}

/** 16px dot + shop name, 12.5px ink-3. */
export function VendorBadge({ vendorId, link = false, className }: VendorBadgeProps) {
  const vendor = vendorById(vendorId)
  if (!vendor) return null
  const classes = cn('inline-flex min-w-0 items-center gap-1.5 text-[12.5px] font-medium text-ink-3', className)
  const body = (
    <>
      <VendorDot vendor={vendor} />
      <span className="truncate">{vendor.name}</span>
    </>
  )
  return link ? (
    <Link to={`/shop/${vendor.id}`} className={cn(classes, 'rounded-sm hover:text-ink')}>
      {body}
    </Link>
  ) : (
    <span className={classes}>{body}</span>
  )
}
