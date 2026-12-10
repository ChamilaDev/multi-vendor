import { Baby, BookOpen, Carrot, Dumbbell, Fish, Headphones, PawPrint, Pill, Shirt, ShoppingBasket, Sofa, Sparkles, type LucideIcon } from 'lucide-react'
import { Link } from 'react-router-dom'

import type { AISLES, AisleId } from '@/data/catalog'
import { cn } from '@/lib/utils'

import { ProductImage } from './ProductImage'

const ICONS: Record<AisleId, LucideIcon> = {
  groceries: ShoppingBasket,
  fresh: Carrot,
  fashion: Shirt,
  beauty: Sparkles,
  'home-living': Sofa,
  electronics: Headphones,
  'baby-kids': Baby,
  pharmacy: Pill,
  pets: PawPrint,
  sports: Dumbbell,
  books: BookOpen,
  seafood: Fish,
}

/** "Aisle 01" + icon square, 4:3 photo, name and product count. Lifts on hover. */
export function AisleTile({ aisle, className }: { aisle: (typeof AISLES)[number]; className?: string }) {
  const Icon = ICONS[aisle.id]
  return (
    <Link
      to={`/aisle/${aisle.id}`}
      className={cn(
        'group/card flex flex-col gap-3 rounded-2xl border border-line bg-surface p-3.5 transition-[translate,box-shadow] duration-300 ease-[cubic-bezier(.2,.8,.2,1)] hover:-translate-y-[3px] hover:shadow-pop',
        className,
      )}
    >
      <span className="flex items-center justify-between">
        <span className="mono-label text-ink-3">Aisle {aisle.number}</span>
        <span className="grid size-[30px] place-items-center rounded-md text-ink" style={{ backgroundColor: aisle.tone }}>
          <Icon aria-hidden="true" className="size-4" />
        </span>
      </span>
      <ProductImage
        src={aisle.image}
        alt={aisle.imageAlt}
        tone={aisle.tone}
        sizes="(max-width: 768px) 45vw, (max-width: 1024px) 30vw, 200px"
        className="aspect-[4/3] rounded-lg"
      />
      <span className="flex items-baseline justify-between gap-2">
        <b className="text-[15px]">{aisle.name}</b>
        <span className="text-xs text-ink-3 tabular-nums">{aisle.productCount.toLocaleString('en-US')}</span>
      </span>
    </Link>
  )
}
