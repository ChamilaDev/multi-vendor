import { Check, Reply } from 'lucide-react'
import { AnimatePresence, motion } from 'motion/react'
import { useState } from 'react'
import { toast } from 'sonner'

import { Stars } from '@/components/shop/Stars'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { REVIEWS_TO_ANSWER, type ReviewToAnswer } from '@/data/seller'
import { ease } from '@/lib/motion'
import { vendorById } from '@/lib/selectors'
import { SELLER } from '@/data/catalog'
import { useSeller } from '@/store/seller'

const expand = { initial: { opacity: 0, height: 0 }, animate: { opacity: 1, height: 'auto' }, exit: { opacity: 0, height: 0 }, transition: { duration: 0.28, ease } }

function ReviewItem({ r }: { r: ReviewToAnswer }) {
  const replied = useSeller((s) => s.replies[r.id])
  const reply = useSeller((s) => s.reply)
  const [open, setOpen] = useState(false)
  const [text, setText] = useState(r.suggested)
  const fieldId = `reply-${r.id}`

  return (
    <li className="flex flex-col gap-1.5 rounded-xl bg-paper p-3">
      <span className="flex items-center justify-between gap-2 text-xs">
        <b>{r.name}</b>
        <Stars value={r.stars} size={12} />
      </span>
      <span className="text-xs text-ink-3">{r.product}</span>
      <p className="text-sm text-ink-2">{r.body}</p>
      <AnimatePresence initial={false} mode="wait">
        {replied ? (
          <motion.p key="done" {...expand} className="overflow-hidden text-xs font-semibold text-green">
            <Check aria-hidden="true" className="mr-1 inline size-3.5 align-[-2px]" />
            Replied: “{replied}”
          </motion.p>
        ) : open ? (
          <motion.form
            key="form"
            {...expand}
            className="flex flex-col gap-2 overflow-hidden"
            onSubmit={(e) => {
              e.preventDefault()
              if (!text.trim()) return
              reply(r.id, text.trim())
              toast.success(`Reply posted to ${r.name.split(',')[0]}’s review`)
            }}
          >
            <label htmlFor={fieldId} className="sr-only">
              Your reply to {r.name}
            </label>
            <Textarea id={fieldId} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} autoFocus className="min-h-[72px] bg-surface text-sm" />
            <span className="flex gap-2">
              <Button type="submit" size="sm" disabled={!text.trim()}>
                Post reply
              </Button>
              <Button type="button" variant="ghost" size="sm" onClick={() => setOpen(false)}>
                Cancel
              </Button>
            </span>
          </motion.form>
        ) : (
          <motion.span key="btn" {...expand} className="overflow-hidden">
            <Button variant="outline" size="sm" onClick={() => setOpen(true)} aria-label={`Reply to ${r.name}`}>
              <Reply aria-hidden="true" />
              Reply
            </Button>
          </motion.span>
        )}
      </AnimatePresence>
    </li>
  )
}

/** Recent reviews waiting for an answer; Reply opens a prefilled box, the reply is kept in the seller store. */
export function ReviewsToAnswer({ id }: { id?: string }) {
  const replies = useSeller((s) => s.replies)
  const waiting = REVIEWS_TO_ANSWER.filter((r) => !replies[r.id]).length
  const rating = vendorById(SELLER.vendorId)?.rating ?? 0
  return (
    <section id={id} aria-labelledby="rev-h" className="scroll-mt-20 rounded-2xl border border-line bg-surface px-5 py-[18px]">
      <div className="flex items-center justify-between gap-2">
        <h2 id="rev-h" className="text-h3">
          Reviews to answer
        </h2>
        <span className="inline-flex items-center gap-1 text-xs">
          <Stars value={rating} size={12} />
          {rating.toFixed(1)}
        </span>
      </div>
      <p className="mt-1 text-xs text-ink-3" aria-live="polite">
        {waiting ? `${waiting} waiting for a reply` : 'All caught up'}
      </p>
      <ul className="mt-3 flex flex-col gap-3">
        {REVIEWS_TO_ANSWER.map((r) => (
          <ReviewItem key={r.id} r={r} />
        ))}
      </ul>
    </section>
  )
}
