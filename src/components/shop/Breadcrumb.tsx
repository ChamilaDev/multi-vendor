import { ChevronRight } from 'lucide-react'
import { Fragment } from 'react'
import { Link } from 'react-router-dom'

import { cn } from '@/lib/utils'

/** Home › Aisle › Current. The last item is the current page. */
export function Breadcrumb({ items, className }: { items: { label: string; to?: string }[]; className?: string }) {
  return (
    <nav aria-label="Breadcrumb" className={cn('text-xs text-ink-3', className)}>
      <ol className="flex flex-wrap items-center gap-1.5">
        {items.map((it, i) => {
          const last = i === items.length - 1
          return (
            <Fragment key={`${it.label}-${i}`}>
              <li>
                {last ? (
                  <span aria-current="page" className="font-semibold text-ink">
                    {it.label}
                  </span>
                ) : it.to ? (
                  <Link to={it.to} className="rounded-sm hover:text-ink hover:underline">
                    {it.label}
                  </Link>
                ) : (
                  <span>{it.label}</span>
                )}
              </li>
              {!last && (
                <li aria-hidden="true">
                  <ChevronRight className="size-3" />
                </li>
              )}
            </Fragment>
          )
        })}
      </ol>
    </nav>
  )
}
