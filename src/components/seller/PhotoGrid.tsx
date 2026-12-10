import { ImagePlus, Star, X } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useRef, useState, type ChangeEvent } from 'react'
import { toast } from 'sonner'

import { MAX_PHOTOS } from '@/data/seller'
import { ease } from '@/lib/motion'
import { fileToPreview } from '@/lib/product-form'
import { cn } from '@/lib/utils'

const MAX_BYTES = 10 * 1024 * 1024
const TYPES = ['image/jpeg', 'image/png', 'image/webp']

/**
 * Six photo slots; the first (cover) spans two rows. "Add photo" opens the file picker and shows a
 * local preview (downscaled data URL, nothing is uploaded). Remove, or make another photo the cover.
 */
export function PhotoGrid({ photos, onChange, error, id }: { photos: string[]; onChange: (photos: string[]) => void; error?: string; id?: string }) {
  const input = useRef<HTMLInputElement>(null)
  const [busy, setBusy] = useState(false)
  const free = MAX_PHOTOS - photos.length

  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    if (!files.length) return
    const ok = files.filter((f) => TYPES.includes(f.type) && f.size <= MAX_BYTES)
    if (ok.length < files.length) toast.error('Some files were skipped', { description: 'Use JPG, PNG or WebP photos up to 10 MB.' })
    if (ok.length > free) toast(`Only ${free} more ${free === 1 ? 'photo fits' : 'photos fit'}`, { description: `A listing can have ${MAX_PHOTOS} photos.` })
    setBusy(true)
    try {
      const previews = await Promise.all(ok.slice(0, free).map((f) => fileToPreview(f)))
      onChange([...photos, ...previews])
    } catch {
      toast.error('That file couldn’t be read as a photo.')
    } finally {
      setBusy(false)
    }
  }

  const slots = Array.from({ length: MAX_PHOTOS }, (_, i) => photos[i] ?? null)

  return (
    <div>
      <input ref={input} type="file" accept={TYPES.join(',')} multiple hidden onChange={pick} aria-hidden="true" tabIndex={-1} />
      <ul
        id={id}
        aria-label="Product photos"
        className="grid grid-cols-3 grid-rows-[repeat(3,88px)] gap-2.5 sm:grid-cols-[2fr_repeat(3,minmax(0,1fr))] sm:grid-rows-[repeat(2,96px)]"
      >
        <AnimatePresence initial={false}>
          {slots.map((src, i) => {
            const cover = i === 0
            const firstEmpty = !src && i === photos.length
            return (
              <motion.li
                key={src ? (photos.indexOf(src) === i ? src : `${src}#${i}`) : `empty-${i}`}
                layout
                initial={{ opacity: 0, scale: 0.92 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.25, ease }}
                className={cn('group/photo relative overflow-hidden rounded-xl', cover && 'col-span-2 row-span-2 sm:col-span-1', src ? 'bg-sunken' : 'border-[1.5px] border-dashed border-line-2 bg-surface')}
              >
                {src ? (
                  <>
                    <img src={src} alt={cover ? 'Cover photo' : `Photo ${i + 1}`} className="size-full object-cover" />
                    {cover && <span className="absolute bottom-2 left-2 rounded-md bg-ink/80 px-2 py-0.5 text-[11px] font-semibold text-white">Cover</span>}
                    <button
                      type="button"
                      aria-label={cover ? 'Remove cover photo' : `Remove photo ${i + 1}`}
                      onClick={() => onChange(photos.filter((_, j) => j !== i))}
                      className="absolute top-1.5 right-1.5 grid size-7 cursor-pointer place-items-center rounded-full bg-surface shadow-sm hover:bg-sunken"
                    >
                      <X aria-hidden="true" className="size-4" />
                    </button>
                    {!cover && (
                      <button
                        type="button"
                        aria-label={`Make photo ${i + 1} the cover`}
                        onClick={() => onChange([src, ...photos.filter((_, j) => j !== i)])}
                        className="absolute bottom-1.5 left-1.5 grid size-7 cursor-pointer place-items-center rounded-full bg-surface opacity-0 shadow-sm transition-opacity group-hover/photo:opacity-100 focus-visible:opacity-100"
                      >
                        <Star aria-hidden="true" className="size-3.5" />
                      </button>
                    )}
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => input.current?.click()}
                    disabled={busy || !firstEmpty}
                    tabIndex={firstEmpty ? 0 : -1}
                    aria-label={firstEmpty ? (cover ? 'Add cover photo' : 'Add photo') : undefined}
                    aria-hidden={firstEmpty ? undefined : true}
                    className="absolute inset-0 flex cursor-pointer flex-col items-center justify-center gap-1 text-xs font-semibold text-ink-3 transition-colors hover:text-ink disabled:cursor-default disabled:hover:text-ink-3"
                  >
                    <ImagePlus aria-hidden="true" className="size-5" />
                    {firstEmpty && (busy ? 'Adding…' : 'Add photo')}
                  </button>
                )}
              </motion.li>
            )
          })}
        </AnimatePresence>
      </ul>
      {error && (
        <p role="alert" className="mt-2 text-xs font-semibold text-red">
          {error}
        </p>
      )}
    </div>
  )
}
