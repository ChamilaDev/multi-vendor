import { zodResolver } from '@hookform/resolvers/zod'
import { ArrowLeft, Bold, Check, Italic, List, Plus, Sparkles, X } from 'lucide-react'
import { motion } from 'motion/react'
import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react'
import { Controller, useForm, useWatch, type FieldErrors, type Path, type PathValue } from 'react-hook-form'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import { EarningsStrip } from '@/components/seller/EarningsStrip'
import { ListingQuality } from '@/components/seller/ListingQuality'
import { PhotoGrid } from '@/components/seller/PhotoGrid'
import { VariantTable } from '@/components/seller/VariantTable'
import { VendorDot } from '@/components/shop/VendorBadge'
import { Button, buttonVariants } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { Switch } from '@/components/ui/switch'
import { Textarea } from '@/components/ui/textarea'
import { SELLER } from '@/data/catalog'
import { MAX_PHOTOS, NAME_MAX, PRODUCT_AISLES } from '@/data/seller'
import { ease, rise } from '@/lib/motion'
import { basePrice, listingQuality, productSchema, suggestDescription, toNumber, type ProductForm } from '@/lib/product-form'
import { vendorById } from '@/lib/selectors'
import { cn, formatRs } from '@/lib/utils'
import { useSeller, type ProductDraft } from '@/store/seller'

const shop = vendorById(SELLER.vendorId)!

function Card({ title, aside, children, className, delay = 0, id }: { title: string; aside?: ReactNode; children: ReactNode; className?: string; delay?: number; id?: string }) {
  const h = `${id ?? title.toLowerCase().replace(/\W+/g, '-')}-h`
  return (
    <motion.section id={id} variants={rise} initial="hidden" animate="show" custom={delay} aria-labelledby={h} className={cn('scroll-mt-6 rounded-2xl border border-line bg-surface', className)}>
      <div className="flex flex-wrap items-center justify-between gap-2 px-[22px] pt-5">
        <h2 id={h} className="text-h3">
          {title}
        </h2>
        {aside}
      </div>
      {children}
    </motion.section>
  )
}

function FieldError({ id, msg }: { id: string; msg?: string }) {
  return msg ? (
    <span id={id} className="text-xs font-semibold text-red">
      {msg}
    </span>
  ) : null
}

const errCount = (e: FieldErrors<ProductForm>): number =>
  Object.values(e).reduce((n, v) => n + (Array.isArray(v) ? v.filter(Boolean).reduce((m, r) => m + Object.keys(r ?? {}).length, 0) : 1), 0)

function savedLabel(iso: string | null, saving: boolean) {
  if (saving) return 'Saving…'
  if (!iso) return 'Not saved yet'
  const t = new Date(iso).toLocaleTimeString('en-LK', { hour: 'numeric', minute: '2-digit', hour12: true }).toLowerCase()
  return `Draft saved ${t}`
}

export default function AddProduct() {
  const draft = useSeller((s) => s.draft)
  const savedAt = useSeller((s) => s.draftSavedAt)
  const published = useSeller((s) => s.published)
  const saveDraft = useSeller((s) => s.saveDraft)
  const publish = useSeller((s) => s.publish)
  const [saving, setSaving] = useState(false)
  const [tag, setTag] = useState('')
  const descRef = useRef<HTMLTextAreaElement | null>(null)

  const form = useForm<ProductForm>({ resolver: zodResolver(productSchema), defaultValues: draft, mode: 'onTouched' })
  const { register, control, setValue, formState, handleSubmit, getValues } = form
  const { errors, isSubmitted } = formState
  const v = useWatch({ control }) as ProductDraft

  // Autosave: every change lands in the seller store (persisted) shortly after typing stops.
  useEffect(() => {
    let t: number | undefined
    const unsubscribe = form.subscribe({
      formState: { values: true },
      callback: () => {
        setSaving(true)
        window.clearTimeout(t)
        t = window.setTimeout(() => {
          saveDraft(getValues() as ProductDraft)
          setSaving(false)
        }, 600)
      },
    })
    return () => {
      unsubscribe()
      window.clearTimeout(t)
    }
  }, [form, getValues, saveDraft])

  const aisle = PRODUCT_AISLES.find((a) => a.id === v.aisle) ?? PRODUCT_AISLES[0]
  const base = basePrice(v)
  const { checks, score } = listingQuality(v)
  const set = <K extends Path<ProductForm>>(k: K, val: PathValue<ProductForm, K>) => setValue(k, val, { shouldDirty: true, shouldValidate: isSubmitted })

  /* description toolbar */
  const wrap = (before: string, after = before, fallback = 'text') => {
    const el = descRef.current
    if (!el) return
    const { selectionStart: s, selectionEnd: e, value } = el
    const sel = value.slice(s, e) || fallback
    set('description', value.slice(0, s) + before + sel + after + value.slice(e))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + before.length, s + before.length + sel.length)
    })
  }
  const bullet = () => {
    const el = descRef.current
    if (!el) return
    const { selectionStart: s, value } = el
    const lineStart = value.lastIndexOf('\n', s - 1) + 1
    set('description', value.slice(0, lineStart) + '• ' + value.slice(lineStart))
    requestAnimationFrame(() => {
      el.focus()
      el.setSelectionRange(s + 2, s + 2)
    })
  }

  /* tags */
  const addTag = () => {
    const t = tag.trim().toLowerCase().replace(/,+$/, '')
    if (!t) return
    if (v.tags.includes(t)) return setTag('')
    if (v.tags.length >= 8) return toast('Up to 8 tags', { description: 'Remove one to add another.' })
    set('tags', [...v.tags, t])
    setTag('')
  }
  const onTagKey = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' || e.key === ',') {
      e.preventDefault()
      addTag()
    } else if (e.key === 'Backspace' && !tag && v.tags.length) {
      set('tags', v.tags.slice(0, -1))
    }
  }

  const onSaveDraft = () => {
    saveDraft(getValues() as ProductDraft)
    setSaving(false)
    toast.success('Draft saved', { description: 'Only you can see it until you publish.' })
  }

  const onPublish = handleSubmit(
    (values) => {
      publish(values as ProductDraft)
      setSaving(false)
      toast.success(published ? 'Listing updated' : 'Published', {
        description: values.showInAisle ? `Live in the ${aisle.name} aisle. Shoppers can buy it now.` : 'Live, but hidden from the aisle. Share the link to sell it.',
      })
    },
    (errs) => {
      saveDraft(getValues() as ProductDraft)
      const n = errCount(errs)
      toast.error(`Fix ${n} ${n === 1 ? 'thing' : 'things'} before publishing`, { description: 'The fields to check are marked in red.' })
      if (errs.photos) document.getElementById('photos')?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    },
  )

  const desc = register('description')
  const unit = v.hasSizes ? v.variants[0]?.size || 'Size' : v.weight || 'Single size'
  const sale = v.was !== null && base !== null && v.was > base

  return (
    <form onSubmit={onPublish} noValidate className="flex flex-col">
      <header className="flex flex-wrap items-center gap-3.5 border-b border-line bg-surface px-[18px] py-4 sm:px-8 sm:py-5">
        <Link to="/seller" aria-label="Back to dashboard" className={cn(buttonVariants({ variant: 'outline', size: 'icon' }))}>
          <ArrowLeft aria-hidden="true" />
        </Link>
        <div className="flex min-w-[160px] flex-1 flex-col">
          <span className="text-xs text-ink-3">Products · {published ? 'Published' : 'New'}</span>
          <h1 className="font-display text-2xl leading-tight font-bold tracking-[-.025em]">Add a product</h1>
        </div>
        <span className="inline-flex items-center gap-1.5 text-xs text-ink-3" aria-live="polite">
          {!saving && savedAt && <Check aria-hidden="true" className="size-3.5 text-green" />}
          {savedLabel(savedAt, saving)}
        </span>
        <Button type="button" variant="outline" onClick={onSaveDraft}>
          Save draft
        </Button>
        <Button type="submit" variant="red">
          {published ? 'Update listing' : 'Publish'}
        </Button>
      </header>

      <div className="grid grid-cols-1 items-start gap-6 px-[18px] pt-[26px] pb-14 sm:px-8 lg:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex min-w-0 flex-col gap-[18px]">
          {/* Photos */}
          <Card id="photos" title="Photos" aside={<span className="text-xs text-ink-3">{v.photos.length} of {MAX_PHOTOS} · first photo is the cover</span>}>
            <div className="px-[22px] pt-3.5 pb-5">
              <Controller control={control} name="photos" render={({ field }) => <PhotoGrid photos={field.value} onChange={(p) => set('photos', p)} error={errors.photos?.message} />} />
              <p className="mt-2.5 text-xs text-ink-3">Square photos on a plain background sell best. JPG, PNG or WebP, up to 10 MB each. Photos stay in this browser.</p>
            </div>
          </Card>

          {/* Basic details */}
          <Card title="Basic details" delay={0.05}>
            <div className="flex flex-col gap-3.5 px-[22px] pt-3.5 pb-5">
              <div className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="p-name">Product name</Label>
                  <span className={cn('text-xs tabular-nums', v.name.length > NAME_MAX - 10 ? 'text-amber' : 'text-ink-3')} aria-live="polite">
                    {v.name.length} / {NAME_MAX}
                  </span>
                </div>
                <Input id="p-name" maxLength={NAME_MAX} aria-invalid={!!errors.name || undefined} aria-describedby={errors.name ? 'p-name-err' : undefined} {...register('name')} />
                <FieldError id="p-name-err" msg={errors.name?.message} />
              </div>

              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-aisle">Aisle</Label>
                  <Controller
                    control={control}
                    name="aisle"
                    render={({ field }) => (
                      <Select
                        value={field.value}
                        onValueChange={(a) => {
                          field.onChange(a)
                          const next = PRODUCT_AISLES.find((x) => x.id === a)
                          if (next) set('category', next.categories[0])
                        }}
                      >
                        <SelectTrigger id="p-aisle" className="h-[46px] w-full">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {PRODUCT_AISLES.map((a) => (
                            <SelectItem key={a.id} value={a.id}>
                              {a.name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-cat">Category</Label>
                  <Controller
                    control={control}
                    name="category"
                    render={({ field }) => (
                      <Select value={field.value} onValueChange={field.onChange}>
                        <SelectTrigger id="p-cat" className="h-[46px] w-full" aria-invalid={!!errors.category || undefined}>
                          <SelectValue placeholder="Pick one" />
                        </SelectTrigger>
                        <SelectContent>
                          {aisle.categories.map((c) => (
                            <SelectItem key={c} value={c}>
                              {c}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  />
                  <FieldError id="p-cat-err" msg={errors.category?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-brand">Brand</Label>
                  <Input id="p-brand" aria-invalid={!!errors.brand || undefined} aria-describedby={errors.brand ? 'p-brand-err' : undefined} {...register('brand')} />
                  <FieldError id="p-brand-err" msg={errors.brand?.message} />
                </div>
              </div>

              <div className="flex flex-col gap-1.5">
                <Label htmlFor="p-desc">Description</Label>
                <div className={cn('overflow-hidden rounded-[10px] border-[1.5px] bg-surface focus-within:border-ink', errors.description ? 'border-red' : 'border-line-2')}>
                  <div role="toolbar" aria-label="Formatting" className="flex items-center gap-0.5 border-b border-line bg-sunken p-1.5">
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Bold" onClick={() => wrap('**')}>
                      <Bold aria-hidden="true" className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Italic" onClick={() => wrap('_')}>
                      <Italic aria-hidden="true" className="size-4" />
                    </Button>
                    <Button type="button" variant="ghost" size="icon-sm" aria-label="Bulleted list" onClick={bullet}>
                      <List aria-hidden="true" className="size-4" />
                    </Button>
                    <span className="flex-1" />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      disabled={v.name.trim().length < 3}
                      onClick={() => {
                        set('description', suggestDescription(v.name, v.brand, v.aisle))
                        toast('Description suggested from the title', { description: 'Read it through and make it yours.' })
                      }}
                    >
                      <Sparkles aria-hidden="true" />
                      Suggest from title
                    </Button>
                  </div>
                  <Textarea
                    id="p-desc"
                    {...desc}
                    ref={(el) => {
                      desc.ref(el)
                      descRef.current = el
                    }}
                    aria-invalid={!!errors.description || undefined}
                    aria-describedby={`p-desc-count${errors.description ? ' p-desc-err' : ''}`}
                    className="min-h-[120px] resize-none rounded-none border-0 leading-[1.55] focus-visible:outline-none"
                  />
                </div>
                <div className="flex justify-between gap-3">
                  <FieldError id="p-desc-err" msg={errors.description?.message} />
                  <span id="p-desc-count" className={cn('ml-auto text-xs tabular-nums', v.description.trim().length >= 100 ? 'text-green' : 'text-ink-3')}>
                    {v.description.trim().length} characters{v.description.trim().length < 100 && ' · 100+ reads best'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-1.5">
                <Label htmlFor="p-tag" className="mr-1 text-xs font-normal text-ink-3">
                  Tags
                </Label>
                {v.tags.map((t) => (
                  <motion.button
                    key={t}
                    type="button"
                    layout
                    initial={{ opacity: 0, scale: 0.9 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ duration: 0.2, ease }}
                    onClick={() => set('tags', v.tags.filter((x) => x !== t))}
                    aria-label={`Remove tag ${t}`}
                    className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-full border-[1.5px] border-line-2 bg-surface pr-2 pl-2.5 text-[12.5px] font-semibold text-ink-2 hover:border-ink hover:text-ink"
                  >
                    {t}
                    <X aria-hidden="true" className="size-3" />
                  </motion.button>
                ))}
                <span className="inline-flex h-7 items-center gap-1 rounded-full border-[1.5px] border-dashed border-line-2 pr-1 pl-2.5 focus-within:border-ink">
                  <input
                    id="p-tag"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    onKeyDown={onTagKey}
                    onBlur={addTag}
                    placeholder="Add a tag"
                    maxLength={24}
                    className="w-24 bg-transparent text-[12.5px] outline-none placeholder:text-ink-4"
                  />
                  <button type="button" aria-label="Add tag" onClick={addTag} className="grid size-5 cursor-pointer place-items-center rounded-full text-ink-3 hover:bg-sunken hover:text-ink">
                    <Plus aria-hidden="true" className="size-3" />
                  </button>
                </span>
              </div>
            </div>
          </Card>

          {/* Sizes and stock */}
          <Card
            title="Sizes and stock"
            delay={0.1}
            className="overflow-hidden"
            aside={
              <Controller
                control={control}
                name="hasSizes"
                render={({ field }) => (
                  <div className="flex items-center gap-2.5 text-sm font-semibold">
                    <Label htmlFor="p-sizes">Has sizes</Label>
                    <Switch id="p-sizes" checked={field.value} onCheckedChange={(c) => set('hasSizes', c)} />
                  </div>
                )}
              />
            }
          >
            <p className="px-[22px] pt-0.5 pb-4 text-xs text-ink-3">{v.hasSizes ? 'Each size gets its own price and stock count.' : 'One price and one stock count for the whole product.'}</p>
            {v.hasSizes ? (
              <VariantTable control={control} register={register} errors={errors} shopInitials={shop.initials} />
            ) : (
              <div className="grid gap-3 border-t border-line px-[22px] py-4 sm:grid-cols-2">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-price">Price (Rs)</Label>
                  <Input id="p-price" inputMode="numeric" aria-invalid={!!errors.price || undefined} aria-describedby={errors.price ? 'p-price-err' : undefined} {...register('price', { setValueAs: toNumber })} />
                  <FieldError id="p-price-err" msg={errors.price?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-stock">Stock</Label>
                  <Input id="p-stock" inputMode="numeric" aria-invalid={!!errors.stock || undefined} aria-describedby={errors.stock ? 'p-stock-err' : undefined} {...register('stock', { setValueAs: toNumber })} />
                  <FieldError id="p-stock-err" msg={errors.stock?.message} />
                </div>
              </div>
            )}
          </Card>

          {/* Pricing */}
          <Card title="Pricing and what you earn" delay={0.15}>
            <div className="flex flex-col gap-3.5 px-[22px] pt-3.5 pb-5">
              <div className="grid gap-3 sm:grid-cols-3">
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-base">{v.hasSizes ? 'Price (smallest size)' : 'Price'}</Label>
                  <Input id="p-base" readOnly value={base !== null ? formatRs(base) : '—'} aria-describedby="p-base-note" className="bg-sunken text-ink-2" />
                  <span id="p-base-note" className="text-xs text-ink-3">
                    {v.hasSizes ? 'From the sizes table' : 'From the price above'}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-was">Was price (optional)</Label>
                  <Input id="p-was" inputMode="numeric" placeholder="Shows a sale tag" aria-invalid={!!errors.was || undefined} aria-describedby={errors.was ? 'p-was-err' : undefined} {...register('was', { setValueAs: toNumber })} />
                  <FieldError id="p-was-err" msg={errors.was?.message} />
                </div>
                <div className="flex flex-col gap-1.5">
                  <Label htmlFor="p-weight">Shipping weight</Label>
                  <Input id="p-weight" aria-invalid={!!errors.weight || undefined} aria-describedby={errors.weight ? 'p-weight-err' : undefined} {...register('weight')} />
                  <FieldError id="p-weight-err" msg={errors.weight?.message} />
                </div>
              </div>
              <EarningsStrip price={base} />
            </div>
          </Card>
        </div>

        {/* Right column */}
        <motion.aside variants={rise} initial="hidden" animate="show" custom={0.1} aria-label="Preview and checks" className="flex flex-col gap-4 lg:sticky lg:top-6">
          <section aria-labelledby="preview-h" className="rounded-2xl border border-line bg-surface p-[18px]">
            <h2 id="preview-h" className="mono-label text-ink-3">
              Preview
            </h2>
            <article className="mt-3 flex flex-col gap-1">
              <div className="ph relative aspect-square overflow-hidden rounded-[14px]">
                {v.photos[0] ? (
                  <img src={v.photos[0]} alt="" className="size-full object-cover" />
                ) : (
                  <span className="absolute inset-0 grid place-items-center text-xs text-ink-3">No cover photo yet</span>
                )}
                {sale && base !== null && v.was !== null && (
                  <span className="absolute top-2.5 left-2.5 rounded-md bg-red px-2 py-0.5 text-xs font-bold text-white">{Math.round((1 - base / v.was) * 100)}% off</span>
                )}
              </div>
              <span className="mt-2 inline-flex items-center gap-1.5 text-[12.5px] font-medium text-ink-3">
                <VendorDot vendor={shop} />
                {shop.name}
              </span>
              <b className="clamp-2 text-[15px] leading-snug">{v.name.trim() || 'Product name'}</b>
              <span className="text-xs text-ink-3">{unit} · New</span>
              <div className="mt-1.5 flex items-end justify-between">
                <span className="flex flex-col leading-tight">
                  <span className="price text-[19px]">{base !== null ? formatRs(base) : 'Rs —'}</span>
                  {sale && v.was !== null && <span className="text-xs text-ink-3 line-through">{formatRs(v.was)}</span>}
                </span>
                <span aria-hidden="true" className="inline-flex h-[34px] items-center gap-1.5 rounded-full border-[1.5px] border-line-2 px-3 text-[13px] font-semibold">
                  <Plus className="size-4" />
                  Add
                </span>
              </div>
            </article>
          </section>

          <ListingQuality checks={checks} score={score} />

          <section aria-labelledby="vis-h" className="flex flex-col gap-3 rounded-2xl border border-line bg-surface p-[18px]">
            <h2 id="vis-h" className="text-h3">
              Visibility
            </h2>
            {(
              [
                { name: 'showInAisle', label: `Show in ${aisle.name} aisle` },
                { name: 'cashOnDelivery', label: 'Allow cash on delivery' },
                { name: 'promo', label: 'Add to weekend 2-for-1' },
              ] as const
            ).map((s) => (
              <Controller
                key={s.name}
                control={control}
                name={s.name}
                render={({ field }) => (
                  <div className="flex items-center justify-between gap-2.5 text-sm">
                    <Label htmlFor={`vis-${s.name}`} className="font-normal">
                      {s.label}
                    </Label>
                    <Switch id={`vis-${s.name}`} checked={field.value} onCheckedChange={(c) => set(s.name, c)} />
                  </div>
                )}
              />
            ))}
          </section>
        </motion.aside>
      </div>
    </form>
  )
}
