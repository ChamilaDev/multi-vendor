import { useId } from 'react'

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { SORTS, type SortKey } from '@/lib/filters'

export function SortSelect({ value, onChange }: { value: SortKey; onChange: (v: SortKey) => void }) {
  const id = useId()
  return (
    <div className="flex items-center gap-2 text-[13.5px]">
      <label htmlFor={id} className="text-ink-3">
        Sort
      </label>
      <Select value={value} onValueChange={(v) => onChange(v as SortKey)}>
        <SelectTrigger id={id} className="h-[38px] font-semibold data-[size=default]:h-[38px] data-[size=default]:text-[13.5px]">
          <SelectValue />
        </SelectTrigger>
        <SelectContent align="end">
          {SORTS.map((s) => (
            <SelectItem key={s.value} value={s.value}>
              {s.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  )
}
