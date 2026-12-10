import { Fragment } from 'react'

import { cn } from '@/lib/utils'

/** Ink band with promises scrolling left (38s loop, pauses on hover), red dots between. */
export function Marquee({ items, className }: { items: string[]; className?: string }) {
  const row = (hidden: boolean) => (
    <div aria-hidden={hidden || undefined} className="inline-flex shrink-0 animate-marquee items-center gap-11 pr-11 group-hover/marq:[animation-play-state:paused]">
      {items.map((t) => (
        <Fragment key={t}>
          <span>{t}</span>
          <span aria-hidden="true" className="text-red">
            ●
          </span>
        </Fragment>
      ))}
    </div>
  )
  return (
    <section aria-label="Announcements" className={cn('group/marq flex overflow-hidden bg-ink py-[15px] whitespace-nowrap text-paper', className)}>
      <div className="flex font-display text-xl font-semibold tracking-[-.01em]">
        {row(false)}
        {row(true)}
      </div>
    </section>
  )
}
