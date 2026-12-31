'use client'

import { useState } from 'react'
import Link from 'next/link'
import { ArrowLeft, ExternalLink, ImagePlus, Loader2, Pencil, Plus, Save, Star, Store, Trash2, X } from 'lucide-react'
import { toast } from 'sonner'
import { LoadingRows, useQueue } from '@/components/admin/kit'
import { ProductPhoto } from '@/components/merch/ProductPhoto'
import { Badge, Card, EmptyState, Notice, fieldClass, labelClass } from '@/components/ui/kit'
import { Button } from '@/components/ui/button'
import {
  createProduct,
  deleteProduct,
  deleteUploadedPhotos,
  listProducts,
  updateProduct,
  type ProductInput,
  type ProductRow,
} from '@/lib/data/merch'
import { APPAREL_COLORS, APPAREL_SIZES, MERCH_CATEGORIES, formatZmw, isPlaceholderPhoto, type MerchColor, type MerchSize } from '@/lib/merch-data'
import { uploadImage } from '@/lib/storage'
import { cn } from '@/lib/utils'

const SIZES: MerchSize[] = [...APPAREL_SIZES, 'One Size']
const CATEGORIES = MERCH_CATEGORIES.filter((c) => c.id !== 'all')
const MAX_PHOTO_MB = 5

/** The Entrepreneurship Committee's shelf: add, edit, hide and delete merch, and swap its photos */
export function StoreProducts() {
  const { rows, error, busy, act, reload } = useQueue<ProductRow>(listProducts, [])
  const [editing, setEditing] = useState<ProductRow | 'new' | null>(null)

  if (editing) {
    return (
      <ProductForm
        product={editing === 'new' ? null : editing}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null)
          reload()
        }}
      />
    )
  }

  const samples = rows?.filter((p) => p.images.some(isPlaceholderPhoto)).length ?? 0

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-muted-foreground">
          {rows ? `${rows.length} ${rows.length === 1 ? 'product' : 'products'}. ` : ''}Changes show in the store within a minute.
        </p>
        <div className="flex gap-2">
          <Button asChild variant="outline"><Link href="/merch">View store <ExternalLink /></Link></Button>
          <Button onClick={() => setEditing('new')}><Plus /> Add product</Button>
        </div>
      </div>

      {error && <Notice tone="error" className="mb-4">{error}</Notice>}
      {samples > 0 && (
        <Notice className="mb-4">
          {samples} {samples === 1 ? 'product uses' : 'products use'} a sample photo. Choose Edit to swap in a picture of the real item.
        </Notice>
      )}

      {!rows ? (
        <LoadingRows />
      ) : rows.length === 0 && !error ? (
        <Card className="p-0"><EmptyState icon={Store} title="No products yet" body="Add your first product to open the store." /></Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((p) => (
            <li key={p.id}>
              <Card className="flex flex-wrap items-center gap-4 p-4">
                <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl"><ProductPhoto src={p.images[0]} sizes="80px" /></span>
                <div className="min-w-0 flex-1 basis-48">
                  <p className="font-bold text-ink">{p.name}</p>
                  <p className="text-sm text-muted-foreground">{formatZmw(Number(p.price_zmw))} · <span className="capitalize">{p.category}</span></p>
                  <p className="mt-1.5 flex flex-wrap gap-1.5">
                    {!p.published && <Badge tone="muted">Hidden</Badge>}
                    {p.featured && <Badge tone="gold">Featured</Badge>}
                    <Badge tone={p.in_stock ? 'success' : 'danger'}>{p.in_stock ? 'In stock' : 'Sold out'}</Badge>
                    {p.images.some(isPlaceholderPhoto) && <Badge>Sample photo</Badge>}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" disabled={busy === p.id} onClick={() => act(p.id, () => updateProduct(p.id, { in_stock: !p.in_stock }), p.in_stock ? 'Marked sold out' : 'Back in stock')}>
                    {p.in_stock ? 'Mark sold out' : 'Mark in stock'}
                  </Button>
                  <Button size="sm" onClick={() => setEditing(p)}><Pencil /> Edit</Button>
                  <Button
                    size="sm"
                    variant="destructive"
                    disabled={busy === p.id}
                    aria-label={`Delete ${p.name}`}
                    onClick={() =>
                      confirm(`Delete ${p.name}? This can’t be undone. To take it off the store for a while, hide it instead.`) &&
                      act(p.id, async () => {
                        await deleteProduct(p.id)
                        await deleteUploadedPhotos(p.images).catch(() => {})
                      }, 'Product deleted')
                    }
                  >
                    <Trash2 />
                  </Button>
                </div>
              </Card>
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}

const chip = (on: boolean) =>
  cn('rounded-full border px-4 py-2 text-sm font-semibold transition-colors', on ? 'border-navy bg-navy text-white' : 'border-border bg-white text-ink hover:border-navy/30')

function ProductForm({ product, onClose, onSaved }: { product: ProductRow | null; onClose: () => void; onSaved: () => void }) {
  const [f, setF] = useState<ProductInput>({
    name: product?.name ?? '',
    description: product?.description ?? '',
    long_description: product?.long_description ?? null,
    category: product?.category ?? 'apparel',
    price_zmw: Number(product?.price_zmw ?? 0),
    compare_at_price_zmw: product?.compare_at_price_zmw == null ? null : Number(product.compare_at_price_zmw),
    images: product?.images ?? [],
    sizes: product?.sizes ?? [],
    colors: product?.colors ?? [],
    badge: product?.badge ?? null,
    in_stock: product?.in_stock ?? true,
    featured: product?.featured ?? false,
    published: product?.published ?? true,
  })
  const [price, setPrice] = useState(product ? String(Number(product.price_zmw)) : '')
  const [oldPrice, setOldPrice] = useState(f.compare_at_price_zmw == null ? '' : String(f.compare_at_price_zmw))
  const [colour, setColour] = useState({ name: '', hex: '#0f2d6e' })
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const set = <K extends keyof ProductInput>(key: K, value: ProductInput[K]) => setF((v) => ({ ...v, [key]: value }))

  const palette = [...APPAREL_COLORS, ...f.colors.filter((c) => !APPAREL_COLORS.some((p) => p.id === c.id))]
  const toggleColour = (c: MerchColor) => set('colors', f.colors.some((x) => x.id === c.id) ? f.colors.filter((x) => x.id !== c.id) : [...f.colors, c])

  const addPhotos = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = [...(e.target.files ?? [])]
    e.target.value = ''
    setUploading(true)
    for (const file of files) {
      if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) toast.error(`${file.name} is not a JPG, PNG or WebP photo.`)
      else if (file.size > MAX_PHOTO_MB * 1024 * 1024) toast.error(`${file.name} is larger than ${MAX_PHOTO_MB} MB.`)
      else {
        try {
          const url = await uploadImage(file, 'merch')
          setF((v) => ({ ...v, images: [...v.images, url] }))
        } catch (err) {
          toast.error(err instanceof Error ? err.message : `${file.name} did not upload.`)
        }
      }
    }
    setUploading(false)
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    const now = Number(price)
    const before = oldPrice.trim() ? Number(oldPrice) : null
    if (!f.name.trim()) return setError('Give the product a name.')
    if (!price.trim() || !(now >= 0)) return setError('Enter the price in Kwacha.')
    if (before !== null && !(before > now)) return setError('The old price must be higher than the price. Leave it empty if there is no discount.')
    setError('')
    setSaving(true)
    const input: ProductInput = {
      ...f,
      name: f.name.trim(),
      description: f.description.trim(),
      long_description: f.long_description?.trim() || null,
      badge: f.badge?.trim() || null,
      price_zmw: now,
      compare_at_price_zmw: before,
      sizes: SIZES.filter((s) => f.sizes.includes(s)),
    }
    try {
      if (product) await updateProduct(product.id, input)
      else await createProduct(input)
      await deleteUploadedPhotos((product?.images ?? []).filter((u) => !input.images.includes(u))).catch(() => {})
      toast.success(product ? 'Product saved' : 'Product added')
      onSaved()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the product.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-5">
      <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy-deep">
        <ArrowLeft className="h-4 w-4" /> All products
      </button>
      <h2 className="text-3xl text-ink">{product ? `Edit ${product.name}` : 'Add a product'}</h2>

      <Card>
        <h3 className="font-bold text-ink">Photos</h3>
        <p className="mb-4 mt-1 text-sm text-muted-foreground">The first photo is the one shoppers see in the store. Square photos look best, up to {MAX_PHOTO_MB} MB each.</p>
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {f.images.map((src, i) => (
            <li key={src} className="relative aspect-square overflow-hidden rounded-2xl">
              <ProductPhoto src={src} alt={`Photo ${i + 1}`} sizes="200px" />
              <span className="absolute left-2 top-2 flex gap-1.5">
                {i === 0 ? (
                  <Badge tone="gold">Main</Badge>
                ) : (
                  <button type="button" aria-label={`Make photo ${i + 1} the main photo`} onClick={() => set('images', [src, ...f.images.filter((u) => u !== src)])} className="flex h-8 w-8 items-center justify-center rounded-full bg-white text-navy shadow">
                    <Star className="h-4 w-4" />
                  </button>
                )}
              </span>
              <button type="button" aria-label={`Remove photo ${i + 1}`} onClick={() => set('images', f.images.filter((u) => u !== src))} className="absolute right-2 top-2 flex h-8 w-8 items-center justify-center rounded-full bg-white text-destructive shadow">
                <X className="h-4 w-4" />
              </button>
            </li>
          ))}
          <li>
            <label className={cn('flex aspect-square cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border-2 border-dashed border-navy/25 bg-navy-soft/50 text-sm font-semibold text-navy hover:bg-navy-soft focus-within:ring-[3px] focus-within:ring-navy/20', uploading && 'pointer-events-none opacity-60')}>
              {uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}
              {uploading ? 'Uploading…' : 'Add photos'}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/avif" multiple onChange={addPhotos} className="sr-only" />
            </label>
          </li>
        </ul>
      </Card>

      <Card className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="p-name" className={labelClass}>Name</label>
          <input id="p-name" required maxLength={120} value={f.name} onChange={(e) => set('name', e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="p-price" className={labelClass}>Price (K)</label>
          <input id="p-price" type="number" min={0} step="0.01" inputMode="decimal" required value={price} onChange={(e) => setPrice(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="p-old" className={labelClass}>Old price (optional)</label>
          <input id="p-old" type="number" min={0} step="0.01" inputMode="decimal" value={oldPrice} onChange={(e) => setOldPrice(e.target.value)} className={fieldClass} placeholder="Shown crossed out" />
        </div>
        <div>
          <label htmlFor="p-category" className={labelClass}>Category</label>
          <select id="p-category" value={f.category} onChange={(e) => set('category', e.target.value as ProductInput['category'])} className={cn(fieldClass, 'select-field')}>
            {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
          </select>
        </div>
        <div>
          <label htmlFor="p-badge" className={labelClass}>Label (optional)</label>
          <input id="p-badge" maxLength={30} value={f.badge ?? ''} onChange={(e) => set('badge', e.target.value)} className={fieldClass} placeholder="e.g. New" />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="p-short" className={labelClass}>Short description</label>
          <input id="p-short" maxLength={300} value={f.description} onChange={(e) => set('description', e.target.value)} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="p-long" className={labelClass}>Full description (optional)</label>
          <textarea id="p-long" rows={4} value={f.long_description ?? ''} onChange={(e) => set('long_description', e.target.value)} className={cn(fieldClass, 'py-3')} />
        </div>
      </Card>

      <Card className="space-y-6">
        <fieldset>
          <legend className={labelClass}>Sizes</legend>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((s) => (
              <button key={s} type="button" aria-pressed={f.sizes.includes(s)} onClick={() => set('sizes', f.sizes.includes(s) ? f.sizes.filter((x) => x !== s) : [...f.sizes, s])} className={chip(f.sizes.includes(s))}>{s}</button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend className={labelClass}>Colours</legend>
          <div className="flex flex-wrap gap-2">
            {palette.map((c) => {
              const on = f.colors.some((x) => x.id === c.id)
              return (
                <button key={c.id} type="button" aria-pressed={on} onClick={() => toggleColour(c)} className={cn(chip(on), 'inline-flex items-center gap-2')}>
                  <span className="h-4 w-4 rounded-full border border-black/15" style={{ background: c.hex }} /> {c.name}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex max-w-md items-center gap-2">
            <input type="color" aria-label="New colour" value={colour.hex} onChange={(e) => setColour({ ...colour, hex: e.target.value })} className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-border bg-white p-1" />
            <input aria-label="New colour name" maxLength={40} value={colour.name} onChange={(e) => setColour({ ...colour, name: e.target.value })} className={fieldClass} placeholder="Another colour, e.g. Sky blue" />
            <Button
              type="button"
              variant="outline"
              disabled={!colour.name.trim()}
              onClick={() => {
                const name = colour.name.trim()
                const id = name.toLowerCase().replace(/\s+/g, '-')
                if (!f.colors.some((c) => c.id === id)) set('colors', [...f.colors, { id, name, hex: colour.hex }])
                setColour({ ...colour, name: '' })
              }}
            >
              Add
            </Button>
          </div>
        </fieldset>
        <div className="grid gap-3 sm:grid-cols-3">
          {([['in_stock', 'In stock', 'Shoppers can order it'], ['featured', 'Featured', 'Shown at the top of the store'], ['published', 'Visible', 'Turn off to hide it']] as const).map(([key, label, hint]) => (
            <label key={key} className="flex cursor-pointer items-start gap-3 rounded-2xl bg-navy-soft/60 p-4">
              <input type="checkbox" checked={f[key]} onChange={(e) => set(key, e.target.checked)} className="mt-0.5 h-5 w-5 accent-navy" />
              <span><span className="block text-sm font-semibold text-ink">{label}</span><span className="block text-sm text-muted-foreground">{hint}</span></span>
            </label>
          ))}
        </div>
      </Card>

      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={saving || uploading}><Save /> {saving ? 'Saving…' : product ? 'Save changes' : 'Add product'}</Button>
        <Button type="button" size="lg" variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}
