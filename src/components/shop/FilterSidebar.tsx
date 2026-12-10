import { useId, type ReactNode } from 'react'

import { Checkbox } from '@/components/ui/checkbox'
import { Chip } from '@/components/ui/chip'
import { Label } from '@/components/ui/label'
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group'
import { Slider } from '@/components/ui/slider'
import { Switch } from '@/components/ui/switch'
import type { Product } from '@/data/catalog'
import { GOOD_TO_KNOW } from '@/data/filters'
import { priceHistogram, priceRange, type Filters } from '@/lib/filters'
import { vendorById } from '@/lib/selectors'
import type { SetFilters } from '@/lib/useFilters'
import { cn, formatRs } from '@/lib/utils'

import { Stars } from './Stars'
import { VendorDot } from './VendorBadge'

function Group({ title, children, className }: { title: string; children: ReactNode; className?: string }) {
  const id = useId()
  return (
    <div role="group" aria-labelledby={id} className={cn('flex flex-col gap-2.5 border-b border-line py-4 last:border-b-0', className)}>
      <h3 id={id} className="font-sans text-[13.5px] font-bold">
        {title}
      </h3>
      {children}
    </div>
  )
}

interface FilterSidebarProps {
  /** Products the filters choose from (after the sub-category / aisle facet). */
  pool: Product[]
  filters: Filters
  set: SetFilters
  /** id prefix so the desktop sidebar and the mobile sheet don't share ids. */
  idPrefix: string
}

/** Price histogram + slider, shops, delivery switches, rating, good-to-know chips. */
export function FilterSidebar({ pool, filters: f, set, idPrefix }: FilterSidebarProps) {
  const range = priceRange(pool)
  const max = Math.min(f.max ?? range.max, range.max)
  const hist = priceHistogram(pool, range)

  const shopCounts = new Map<string, number>()
  for (const p of pool) shopCounts.set(p.vendorId, (shopCounts.get(p.vendorId) ?? 0) + 1)
  // Keep selected shops listed even if the facet no longer contains them.
  for (const id of f.shops) if (!shopCounts.has(id)) shopCounts.set(id, 0)
  const shops = [...shopCounts.entries()].sort((a, b) => b[1] - a[1])

  const tags = GOOD_TO_KNOW.filter((g) => f.tags.includes(g.id) || pool.some((p) => g.ids.includes(p.id)))
  const toggle = (list: string[], id: string) => (list.includes(id) ? list.filter((x) => x !== id) : [...list, id])

  const switches: { key: 'sameday' | 'sale' | 'cod'; label: string; on: boolean }[] = [
    { key: 'sameday', label: 'Same-day delivery', on: f.sameDay },
    { key: 'sale', label: 'On sale', on: f.sale },
    { key: 'cod', label: 'Cash on delivery', on: f.cod },
  ]

  return (
    <div className="flex flex-col">
      <Group title="Price">
        <div className="flex h-[46px] items-end gap-[3px]" aria-hidden="true">
          {hist.map((b) => (
            <span
              key={b.from}
              className={cn('flex-1 rounded-t-[3px] transition-colors duration-200', b.from < max ? 'bg-ink' : 'bg-line-2')}
              style={{ height: `${Math.max(b.n ? 10 : 4, b.h * 100)}%` }}
            />
          ))}
        </div>
        <Slider
          min={range.min}
          max={range.max}
          step={range.step}
          value={[max]}
          thumbLabels={['Maximum price']}
          onValueChange={([v]) => set({ max: v >= range.max ? null : v })}
        />
        <div className="flex justify-between text-xs text-ink-2">
          <span>{formatRs(range.min)}</span>
          <b className="text-ink">{f.max === null ? 'Any price' : `Up to ${formatRs(max)}`}</b>
        </div>
      </Group>

      {shops.length > 1 && (
        <Group title="Shop">
          <div className="flex flex-col gap-1.5">
            {shops.map(([id, n]) => {
              const v = vendorById(id)
              if (!v) return null
              const cid = `${idPrefix}-shop-${id}`
              return (
                <div key={id} className="flex items-center gap-2.5">
                  <Checkbox id={cid} checked={f.shops.includes(id)} onCheckedChange={() => set({ shop: toggle(f.shops, id) })} />
                  <Label htmlFor={cid} className="flex min-w-0 flex-1 cursor-pointer items-center gap-1.5 py-0.5 text-sm font-normal">
                    <VendorDot vendor={v} />
                    <span className="truncate">{v.name}</span>
                    <span className="ml-auto text-xs text-ink-3 tabular-nums">{n}</span>
                  </Label>
                </div>
              )
            })}
          </div>
        </Group>
      )}

      <Group title="Delivery & offers" className="gap-3">
        {switches.map((s) => {
          const sid = `${idPrefix}-${s.key}`
          return (
            <div key={s.key} className="flex items-center justify-between gap-2.5">
              <Label htmlFor={sid} className="cursor-pointer text-[13.5px] font-normal">
                {s.label}
              </Label>
              <Switch id={sid} checked={s.on} onCheckedChange={(on) => set({ [s.key]: on })} />
            </div>
          )
        })}
      </Group>

      <Group title="Rating">
        <RadioGroup className="gap-1.5" value={String(f.rating)} onValueChange={(v) => set({ rating: Number(v) })}>
          {[
            [4.5, '4.5 and up'],
            [4, '4.0 and up'],
            [0, 'Any rating'],
          ].map(([r, label]) => {
            const rid = `${idPrefix}-rating-${r}`
            return (
              <div key={r} className="flex items-center gap-2.5">
                <RadioGroupItem id={rid} value={String(r)} />
                <Label htmlFor={rid} className="flex cursor-pointer items-center gap-2 py-0.5 text-[13.5px] font-normal">
                  {Number(r) > 0 && <Stars value={Number(r)} size={13} />}
                  {label}
                </Label>
              </div>
            )
          })}
        </RadioGroup>
      </Group>

      {tags.length > 0 && (
        <Group title="Good to know">
          <div className="flex flex-wrap gap-1.5">
            {tags.map((g) => (
              <Chip key={g.id} selected={f.tags.includes(g.id)} onClick={() => set({ tags: toggle(f.tags, g.id) })} className="h-[30px] px-3 text-[12.5px]">
                {g.label}
              </Chip>
            ))}
          </div>
        </Group>
      )}
    </div>
  )
}
