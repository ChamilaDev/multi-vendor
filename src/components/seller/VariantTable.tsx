import { Plus, Trash2 } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useFieldArray, useWatch, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form'

import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { ease } from '@/lib/motion'
import { nextSize, sku, toNumber, type ProductForm } from '@/lib/product-form'
import { cn } from '@/lib/utils'

interface Props {
  control: Control<ProductForm>
  register: UseFormRegister<ProductForm>
  errors: FieldErrors<ProductForm>
  shopInitials: string
}

const cell = 'h-[38px] px-2.5 text-sm tabular-nums'

/** Sizes with their own price and stock; the SKU is generated from the shop, the product name and the size. */
export function VariantTable({ control, register, errors, shopInitials }: Props) {
  const { fields, append, remove } = useFieldArray({ control, name: 'variants' })
  const name = useWatch({ control, name: 'name' })
  const variants = useWatch({ control, name: 'variants' })
  const rowErrors = errors.variants

  return (
    <div className="border-t border-line">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[560px] text-left text-sm">
          <caption className="sr-only">Sizes, prices and stock</caption>
          <thead className="bg-paper text-xs text-ink-3">
            <tr>
              <th scope="col" className="w-[24%] py-2.5 pr-2.5 pl-[22px] font-semibold">
                Size
              </th>
              <th scope="col" className="w-[22%] py-2.5 pr-2.5 font-semibold">
                Price (Rs)
              </th>
              <th scope="col" className="w-[18%] py-2.5 pr-2.5 font-semibold">
                Stock
              </th>
              <th scope="col" className="py-2.5 pr-2.5 font-semibold">
                SKU
              </th>
              <th scope="col" className="w-14 py-2.5 pr-[22px]">
                <span className="sr-only">Remove</span>
              </th>
            </tr>
          </thead>
          <tbody>
            <AnimatePresence initial={false}>
              {fields.map((f, i) => {
                const size = variants?.[i]?.size ?? ''
                const err = Array.isArray(rowErrors) ? rowErrors[i] : undefined
                const label = size.trim() || `size ${i + 1}`
                return (
                  <motion.tr key={f.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.25, ease }} className="border-t border-line align-top">
                    <th scope="row" className="py-2.5 pr-2.5 pl-[22px] font-normal">
                      <Input aria-label={`Size ${i + 1} name`} aria-invalid={!!err?.size || undefined} placeholder="250 g" className={cn(cell, 'font-semibold')} {...register(`variants.${i}.size`)} />
                      {err?.size && <span className="mt-1 block text-xs font-semibold text-red">{err.size.message}</span>}
                    </th>
                    <td className="py-2.5 pr-2.5">
                      <Input
                        inputMode="numeric"
                        aria-label={`Price for ${label}`}
                        aria-invalid={!!err?.price || undefined}
                        className={cell}
                        {...register(`variants.${i}.price`, { setValueAs: toNumber })}
                      />
                      {err?.price && <span className="mt-1 block text-xs font-semibold text-red">{err.price.message}</span>}
                    </td>
                    <td className="py-2.5 pr-2.5">
                      <Input
                        inputMode="numeric"
                        aria-label={`Stock for ${label}`}
                        aria-invalid={!!err?.stock || undefined}
                        className={cell}
                        {...register(`variants.${i}.stock`, { setValueAs: toNumber })}
                      />
                      {err?.stock && <span className="mt-1 block text-xs font-semibold text-red">{err.stock.message}</span>}
                    </td>
                    <td className="py-2.5 pr-2.5 pt-[19px] font-mono text-xs text-ink-3">{sku(shopInitials, name ?? '', size)}</td>
                    <td className="py-2.5 pr-[22px] text-right">
                      <Button type="button" variant="ghost" size="icon-sm" aria-label={`Remove ${label}`} onClick={() => remove(i)}>
                        <Trash2 aria-hidden="true" className="size-4" />
                      </Button>
                    </td>
                  </motion.tr>
                )
              })}
            </AnimatePresence>
          </tbody>
        </table>
      </div>
      {rowErrors && !Array.isArray(rowErrors) && rowErrors.message && (
        <p role="alert" className="px-[22px] pt-3 text-xs font-semibold text-red">
          {rowErrors.message}
        </p>
      )}
      <div className="border-t border-line px-[22px] py-3">
        <Button type="button" variant="ghost" size="sm" disabled={fields.length >= 8} onClick={() => append({ size: nextSize((variants ?? []).map((v) => v.size)), price: null, stock: null })}>
          <Plus aria-hidden="true" />
          Add a size
        </Button>
      </div>
    </div>
  )
}
