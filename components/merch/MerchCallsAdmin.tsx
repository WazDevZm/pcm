'use client'

import { useState } from 'react'
import { ArrowLeft, Download, ImagePlus, Loader2, Megaphone, Pencil, Phone, Plus, Save, Trash2, Users } from 'lucide-react'
import { toast } from 'sonner'
import { LoadingRows, useQueue, when } from '@/components/admin/kit'
import { ProductPhoto } from '@/components/merch/ProductPhoto'
import { Badge, Card, EmptyState, Notice, fieldClass, labelClass } from '@/components/ui/kit'
import { Button } from '@/components/ui/button'
import { toCsv } from '@/lib/data/members'
import { deleteUploadedPhotos } from '@/lib/data/merch'
import {
  REGISTRATION_STATUSES,
  createCall,
  deleteCall,
  isCallOpen,
  listCalls,
  listRegistrations,
  setRegistrationStatus,
  updateCall,
  type MerchCall,
  type Registration,
  type RegistrationStatus,
} from '@/lib/data/merch-calls'
import { APPAREL_COLORS, APPAREL_SIZES, formatZmw, type MerchColor, type MerchSize } from '@/lib/merch-data'
import { uploadImage } from '@/lib/storage'
import { cn } from '@/lib/utils'

const SIZES: MerchSize[] = [...APPAREL_SIZES, 'One Size']
const MAX_PHOTO_MB = 5
/** Closing dates mean the end of that day in Zambia (UTC+2) */
const toDate = (iso: string | null) => (iso ? new Date(new Date(iso).getTime() + 2 * 3600_000).toISOString().slice(0, 10) : '')
const fromDate = (date: string) => (date ? new Date(`${date}T23:59:59+02:00`).toISOString() : null)
const chip = (on: boolean) =>
  cn('inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm font-semibold transition-colors', on ? 'border-navy bg-navy text-white' : 'border-border bg-white text-ink hover:border-navy/30')

type View = { mode: 'list' } | { mode: 'form'; call: MerchCall | null } | { mode: 'people'; call: MerchCall }

/** The Entrepreneurship Committee's order calls: open one, watch the registrations, order from the totals */
export function MerchCallsAdmin() {
  const { rows, error, busy, act, reload } = useQueue<MerchCall>(listCalls, [])
  const [view, setView] = useState<View>({ mode: 'list' })
  const back = () => {
    setView({ mode: 'list' })
    reload()
  }

  if (view.mode === 'form') return <CallForm call={view.call} onClose={back} />
  if (view.mode === 'people') return <Registrations call={view.call} onClose={back} />

  return (
    <div>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <p className="max-w-lg text-sm text-muted-foreground">Open a call for new merch. People register their size and colour at the top of the store page, and you see the totals here.</p>
        <Button onClick={() => setView({ mode: 'form', call: null })}><Plus /> New order call</Button>
      </div>
      {error && <Notice tone="error" className="mb-4">{error}</Notice>}
      {!rows ? (
        <LoadingRows />
      ) : rows.length === 0 && !error ? (
        <Card className="p-0"><EmptyState icon={Megaphone} title="No order calls yet" body="Open your first call to start collecting sizes and colours." /></Card>
      ) : (
        <ul className="space-y-3">
          {rows.map((c) => {
            const open = isCallOpen(c)
            const expired = c.is_open && !open
            return (
              <li key={c.id}>
                <Card className="flex flex-wrap items-center gap-4 p-4">
                  <span className="relative h-20 w-20 shrink-0 overflow-hidden rounded-2xl"><ProductPhoto src={c.image_url ?? undefined} sizes="80px" /></span>
                  <div className="min-w-0 flex-1 basis-48">
                    <p className="font-bold text-ink">{c.title}</p>
                    <p className="text-sm text-muted-foreground">{formatZmw(Number(c.price_zmw))}{c.closes_at && ` · ${open ? 'closes' : 'closing date'} ${toDate(c.closes_at)}`}</p>
                    <p className="mt-1.5"><Badge tone={open ? 'success' : 'muted'}>{open ? 'Open' : 'Closed'}</Badge></p>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Button size="sm" onClick={() => setView({ mode: 'people', call: c })}><Users /> Registrations</Button>
                    {!expired && (
                      <Button size="sm" variant="outline" disabled={busy === c.id} onClick={() => act(c.id, () => updateCall(c.id, { is_open: !c.is_open }), c.is_open ? 'Call closed' : 'Call opened')}>
                        {c.is_open ? 'Close' : 'Open'}
                      </Button>
                    )}
                    <Button size="sm" variant="outline" onClick={() => setView({ mode: 'form', call: c })}><Pencil /> Edit</Button>
                    <Button
                      size="sm"
                      variant="destructive"
                      disabled={busy === c.id}
                      aria-label={`Delete ${c.title}`}
                      onClick={() =>
                        confirm(`Delete “${c.title}” and everyone’s registrations? This can’t be undone. To stop new ones, close it instead.`) &&
                        act(c.id, async () => {
                          await deleteCall(c.id)
                          if (c.image_url) await deleteUploadedPhotos([c.image_url]).catch(() => {})
                        }, 'Order call deleted')
                      }
                    >
                      <Trash2 />
                    </Button>
                  </div>
                </Card>
              </li>
            )
          })}
        </ul>
      )}
    </div>
  )
}

function CallForm({ call, onClose }: { call: MerchCall | null; onClose: () => void }) {
  const [title, setTitle] = useState(call?.title ?? '')
  const [description, setDescription] = useState(call?.description ?? '')
  const [price, setPrice] = useState(call ? String(Number(call.price_zmw)) : '')
  const [closes, setCloses] = useState(toDate(call?.closes_at ?? null))
  const [image, setImage] = useState(call?.image_url ?? null)
  const [sizes, setSizes] = useState<MerchSize[]>(call?.sizes ?? APPAREL_SIZES)
  const [colors, setColors] = useState<MerchColor[]>(call?.colors ?? APPAREL_COLORS.slice(0, 1))
  const [custom, setCustom] = useState({ name: '', hex: '#7ab8e6' })
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const palette = [...APPAREL_COLORS, ...colors.filter((c) => !APPAREL_COLORS.some((p) => p.id === c.id))]

  const pickPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    if (!/^image\/(jpeg|png|webp|avif)$/.test(file.type)) return void toast.error('Choose a JPG, PNG or WebP photo.')
    if (file.size > MAX_PHOTO_MB * 1024 * 1024) return void toast.error(`That photo is larger than ${MAX_PHOTO_MB} MB.`)
    setUploading(true)
    try {
      setImage(await uploadImage(file, 'merch'))
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'The photo did not upload.')
    } finally {
      setUploading(false)
    }
  }

  const save = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!title.trim()) return setError('Give the item a name.')
    if (!price.trim() || !(Number(price) >= 0)) return setError('Enter the price in Kwacha.')
    setError('')
    setSaving(true)
    const input = {
      title: title.trim(),
      description: description.trim(),
      price_zmw: Number(price),
      image_url: image,
      sizes: SIZES.filter((s) => sizes.includes(s)),
      colors,
      closes_at: fromDate(closes),
    }
    try {
      if (call) await updateCall(call.id, input)
      else await createCall({ ...input, is_open: true })
      if (call?.image_url && call.image_url !== image) await deleteUploadedPhotos([call.image_url]).catch(() => {})
      toast.success(call ? 'Order call saved' : 'Order call is open')
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not save the order call.')
      setSaving(false)
    }
  }

  return (
    <form onSubmit={save} className="space-y-5" noValidate>
      <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy-deep"><ArrowLeft className="h-4 w-4" /> All order calls</button>
      <h2 className="text-3xl text-ink">{call ? `Edit ${call.title}` : 'New order call'}</h2>
      <Card className="grid gap-5 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <label htmlFor="c-title" className={labelClass}>Item</label>
          <input id="c-title" maxLength={120} value={title} onChange={(e) => setTitle(e.target.value)} className={fieldClass} placeholder="e.g. PCM Hoodie 2027" />
        </div>
        <div>
          <label htmlFor="c-price" className={labelClass}>Price (K)</label>
          <input id="c-price" type="number" min={0} step="0.01" inputMode="decimal" value={price} onChange={(e) => setPrice(e.target.value)} className={fieldClass} />
        </div>
        <div>
          <label htmlFor="c-closes" className={labelClass}>Last day to register (optional)</label>
          <input id="c-closes" type="date" value={closes} onChange={(e) => setCloses(e.target.value)} className={fieldClass} />
        </div>
        <div className="sm:col-span-2">
          <label htmlFor="c-desc" className={labelClass}>Details (optional)</label>
          <textarea id="c-desc" rows={3} maxLength={600} value={description} onChange={(e) => setDescription(e.target.value)} className={cn(fieldClass, 'py-3')} placeholder="Material, how to pay, when it will be ready" />
        </div>
      </Card>
      <Card className="space-y-6">
        <fieldset>
          <legend className={labelClass}>Sizes people can choose</legend>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((s) => <button key={s} type="button" aria-pressed={sizes.includes(s)} onClick={() => setSizes(sizes.includes(s) ? sizes.filter((x) => x !== s) : [...sizes, s])} className={chip(sizes.includes(s))}>{s}</button>)}
          </div>
        </fieldset>
        <fieldset>
          <legend className={labelClass}>Colours people can choose</legend>
          <div className="flex flex-wrap gap-2">
            {palette.map((c) => {
              const on = colors.some((x) => x.id === c.id)
              return (
                <button key={c.id} type="button" aria-pressed={on} onClick={() => setColors(on ? colors.filter((x) => x.id !== c.id) : [...colors, c])} className={chip(on)}>
                  <span className="h-4 w-4 rounded-full border border-black/15" style={{ background: c.hex }} /> {c.name}
                </button>
              )
            })}
          </div>
          <div className="mt-3 flex max-w-md items-center gap-2">
            <input type="color" aria-label="New colour" value={custom.hex} onChange={(e) => setCustom({ ...custom, hex: e.target.value })} className="h-12 w-14 shrink-0 cursor-pointer rounded-xl border border-border bg-white p-1" />
            <input aria-label="New colour name" maxLength={40} value={custom.name} onChange={(e) => setCustom({ ...custom, name: e.target.value })} className={fieldClass} placeholder="Another colour" />
            <Button
              type="button"
              variant="outline"
              disabled={!custom.name.trim()}
              onClick={() => {
                const name = custom.name.trim()
                const id = name.toLowerCase().replace(/\s+/g, '-')
                if (!palette.some((c) => c.id === id)) setColors([...colors, { id, name, hex: custom.hex }])
                setCustom({ ...custom, name: '' })
              }}
            >
              Add
            </Button>
          </div>
        </fieldset>
        <div>
          <span className={labelClass}>Photo</span>
          <label className={cn('relative flex h-40 w-40 cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed border-navy/25 bg-navy-soft/50 text-sm font-semibold text-navy focus-within:ring-[3px] focus-within:ring-navy/20', uploading && 'pointer-events-none opacity-60')}>
            {image && !uploading ? <ProductPhoto src={image} alt="Item photo" sizes="160px" /> : <>{uploading ? <Loader2 className="h-6 w-6 animate-spin" /> : <ImagePlus className="h-6 w-6" />}{uploading ? 'Uploading…' : 'Add photo'}</>}
            <input type="file" aria-label="Item photo" accept="image/jpeg,image/png,image/webp,image/avif" onChange={pickPhoto} className="sr-only" />
          </label>
        </div>
      </Card>
      {error && <Notice tone="error">{error}</Notice>}
      <div className="flex flex-wrap gap-3">
        <Button type="submit" size="lg" disabled={saving || uploading}><Save /> {saving ? 'Saving…' : call ? 'Save changes' : 'Open call'}</Button>
        <Button type="button" size="lg" variant="outline" onClick={onClose}>Cancel</Button>
      </div>
    </form>
  )
}

function download(call: MerchCall, rows: Registration[]) {
  const csv = toCsv(
    ['Name', 'Phone', 'Size', 'Colour', 'Quantity', 'Total (K)', 'Status', 'Note', 'Registered'],
    rows.map((r) => [r.name, r.phone, r.size, r.color, r.quantity, Number(r.unit_price_zmw) * r.quantity, r.status, r.note, when(r.created_at)])
  )
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `${call.title.replace(/[^\w-]+/g, '-').toLowerCase()}-orders.csv`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

function Registrations({ call, onClose }: { call: MerchCall; onClose: () => void }) {
  const { rows, error, busy, act } = useQueue<Registration>(() => listRegistrations(call.id), [call.id])
  const active = (rows ?? []).filter((r) => r.status !== 'cancelled')
  const items = active.reduce((n, r) => n + r.quantity, 0)
  const totals = new Map<string, number>()
  for (const r of active) {
    const key = [r.size, r.color].filter(Boolean).join(' · ') || 'Items'
    totals.set(key, (totals.get(key) ?? 0) + r.quantity)
  }

  return (
    <div className="space-y-5">
      <button type="button" onClick={onClose} className="inline-flex items-center gap-1.5 text-sm font-semibold text-navy hover:text-navy-deep"><ArrowLeft className="h-4 w-4" /> All order calls</button>
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="text-3xl text-ink">{call.title}</h2>
        <Button variant="outline" disabled={!rows?.length} onClick={() => download(call, rows ?? [])}><Download /> Download list</Button>
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      {!rows ? (
        <LoadingRows />
      ) : rows.length === 0 && !error ? (
        <Card className="p-0"><EmptyState icon={Users} title="No registrations yet" body="Share the store page so people can register." /></Card>
      ) : (
        <>
          <Card>
            <h3 className="font-bold text-ink">What to order</h3>
            <p className="mt-1 text-sm text-muted-foreground">{items} {items === 1 ? 'item' : 'items'}, {formatZmw(active.reduce((n, r) => n + r.quantity * Number(r.unit_price_zmw), 0))}. Cancelled ones are left out.</p>
            <ul className="mt-4 flex flex-wrap gap-2">
              {[...totals].sort((a, b) => b[1] - a[1]).map(([label, n]) => (
                <li key={label} className="rounded-2xl bg-navy-soft px-4 py-2 text-sm text-navy"><b>{n}</b> {label}</li>
              ))}
            </ul>
          </Card>
          <ul className="space-y-3">
            {rows.map((r) => (
              <li key={r.id}>
                <Card className="flex flex-wrap items-center justify-between gap-3 p-4">
                  <div className="min-w-0 flex-1 basis-56">
                    <p className="font-bold text-ink">{r.name}</p>
                    <p className="text-sm">{r.quantity} × {[r.size, r.color].filter(Boolean).join(' · ') || 'item'} <span className="text-muted-foreground">({formatZmw(r.quantity * Number(r.unit_price_zmw))})</span></p>
                    <p className="mt-1 flex flex-wrap items-center gap-x-3 text-sm text-muted-foreground">
                      <a href={`tel:${r.phone}`} className="inline-flex items-center gap-1 text-navy hover:underline"><Phone className="h-3.5 w-3.5" />{r.phone}</a>
                      {when(r.created_at)}
                    </p>
                    {r.note && <p className="mt-1 text-sm text-muted-foreground">Note: {r.note}</p>}
                  </div>
                  <select
                    aria-label={`Status for ${r.name}`}
                    value={r.status}
                    disabled={busy === r.id}
                    onChange={(e) => act(r.id, () => setRegistrationStatus(r.id, e.target.value as RegistrationStatus), 'Saved')}
                    className="h-11 rounded-full border border-border bg-white px-4 text-sm font-semibold capitalize"
                  >
                    {REGISTRATION_STATUSES.map((s) => <option key={s} value={s}>{s}</option>)}
                  </select>
                </Card>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  )
}
