import { LayoutGrid, List } from 'lucide-react'

import { Segmented } from '@/components/ui/segmented'

export function ViewToggle({ value, onChange }: { value: 'grid' | 'list'; onChange: (v: 'grid' | 'list') => void }) {
  return (
    <Segmented
      aria-label="View"
      value={value}
      onValueChange={onChange}
      options={[
        {
          value: 'grid',
          label: (
            <>
              <LayoutGrid aria-hidden="true" className="size-4" />
              <span className="sr-only">Grid view</span>
            </>
          ),
        },
        {
          value: 'list',
          label: (
            <>
              <List aria-hidden="true" className="size-4" />
              <span className="sr-only">List view</span>
            </>
          ),
        },
      ]}
    />
  )
}
