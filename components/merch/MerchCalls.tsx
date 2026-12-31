'use client'

import { useEffect, useState } from 'react'
import { CalendarClock, CheckCircle2, Minus, Plus } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { ProductPhoto } from '@/components/merch/ProductPhoto'
import { Button } from '@/components/ui/button'
import { Notice, SectionHeader, fieldClass, labelClass } from '@/components/ui/kit'
import { registerForCall, type MerchCall } from '@/lib/data/merch-calls'
import { formatZmw } from '@/lib/merch-data'
import { cn } from '@/lib/utils'

const day = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long', timeZone: 'Africa/Lusaka' })
const chip = (on: boolean) =>
  cn('inline-flex h-11 min-w-[3.25rem] items-center justify-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors', on ? 'border-navy bg-navy text-white' : 'border-border bg-white text-ink hover:border-navy/30')

/** Open order calls at the top of the store. Visitors register a size and colour, no account needed. */
export function MerchCalls({ calls }: { calls: MerchCall[] }) {
  if (!calls.length) return null
  return (
    <section id="order-calls" className="mb-16 scroll-mt-28">
      <SectionHeader title="Order now" description="We order these together. Register your size and colour before the closing date, then pay when the team contacts you." className="!mb-6" />
      <div className="space-y-6">
        {calls.map((call) => <CallCard key={call.id} call={call} />)}
      </div>
    </section>
  )
}

function CallCard({ call }: { call: MerchCall }) {
  const { user, profile } = useAuth()
  const [size, setSize] = useState<string | null>(call.sizes.length === 1 ? call.sizes[0] : null)
  const [color, setColor] = useState<string | null>(call.colors.length === 1 ? call.colors[0].name : null)
  const [quantity, setQuantity] = useState(1)
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [note, setNote] = useState('')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState('')

  useEffect(() => {
    if (!profile) return
    setName((v) => v || profile.name)
    setPhone((v) => v || (profile.phone ?? ''))
  }, [profile])

  const price = Number(call.price_zmw)
  const id = (field: string) => `call-${call.id}-${field}`

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (call.sizes.length && !size) return setError('Choose your size.')
    if (call.colors.length && !color) return setError('Choose a colour.')
    if (name.trim().length < 2) return setError('Enter your name.')
    if (phone.replace(/\D/g, '').length < 9) return setError('Enter a phone number we can reach you on.')
    setError('')
    setSaving(true)
    try {
      await registerForCall({ call_id: call.id, name: name.trim(), phone: phone.trim(), size, color, quantity, note: note.trim() || null })
      setDone([`${quantity} ×`, call.title, [size, color].filter(Boolean).join(', ')].filter(Boolean).join(' '))
    } catch (err) {
      setError(err instanceof Error ? err.message : 'We couldn’t save that. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  return (
    <article className="grid overflow-hidden rounded-[2rem] border border-border bg-white md:grid-cols-2">
      <div className="relative aspect-square md:aspect-auto md:min-h-[28rem]">
        <ProductPhoto src={call.image_url ?? undefined} alt={call.title} sizes="(min-width: 768px) 50vw, 100vw" />
      </div>
      <div className="p-6 md:p-10">
        <h3 className="text-2xl md:text-3xl text-ink">{call.title}</h3>
        <p className="mt-2 text-xl font-bold text-navy">{formatZmw(price)}</p>
        {call.description && <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">{call.description}</p>}
        {call.closes_at && (
          <p className="mt-3 flex items-center gap-2 text-sm font-semibold text-ink"><CalendarClock className="h-4 w-4 text-navy" /> Register by {day(call.closes_at)}</p>
        )}

        {done ? (
          <div className="mt-6 rounded-2xl bg-success-soft p-6" role="status">
            <CheckCircle2 className="h-8 w-8 text-success" />
            <p className="mt-3 font-bold text-ink">You’re on the list</p>
            <p className="mt-1 text-sm text-ink/80">{done}. The Entrepreneurship team will contact you about payment.{user ? ' You can see it on your dashboard.' : ''}</p>
            <Button type="button" variant="outline" className="mt-4" onClick={() => { setDone(''); setNote(''); setQuantity(1) }}>Register another</Button>
          </div>
        ) : (
          <form onSubmit={submit} className="mt-6 space-y-5" noValidate>
            {call.sizes.length > 0 && (
              <fieldset>
                <legend className={labelClass}>Size</legend>
                <div className="flex flex-wrap gap-2">
                  {call.sizes.map((s) => <button key={s} type="button" aria-pressed={size === s} onClick={() => setSize(s)} className={chip(size === s)}>{s}</button>)}
                </div>
              </fieldset>
            )}
            {call.colors.length > 0 && (
              <fieldset>
                <legend className={labelClass}>Colour</legend>
                <div className="flex flex-wrap gap-2">
                  {call.colors.map((c) => (
                    <button key={c.id} type="button" aria-pressed={color === c.name} onClick={() => setColor(c.name)} className={chip(color === c.name)}>
                      <span className="h-4 w-4 rounded-full border border-black/15" style={{ background: c.hex }} /> {c.name}
                    </button>
                  ))}
                </div>
              </fieldset>
            )}
            <div>
              <span className={labelClass}>Quantity</span>
              <div className="inline-flex items-center rounded-full border border-border">
                <button type="button" aria-label="One fewer" onClick={() => setQuantity((q) => Math.max(1, q - 1))} className="flex h-11 w-11 items-center justify-center"><Minus className="h-4 w-4" /></button>
                <span className="w-8 text-center font-bold" aria-live="polite">{quantity}</span>
                <button type="button" aria-label="One more" onClick={() => setQuantity((q) => Math.min(20, q + 1))} className="flex h-11 w-11 items-center justify-center"><Plus className="h-4 w-4" /></button>
              </div>
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label htmlFor={id('name')} className={labelClass}>Your name</label>
                <input id={id('name')} autoComplete="name" maxLength={120} value={name} onChange={(e) => setName(e.target.value)} className={fieldClass} />
              </div>
              <div>
                <label htmlFor={id('phone')} className={labelClass}>Phone number</label>
                <input id={id('phone')} type="tel" autoComplete="tel" maxLength={30} value={phone} onChange={(e) => setPhone(e.target.value)} className={fieldClass} placeholder="097…" />
              </div>
              <div className="sm:col-span-2">
                <label htmlFor={id('note')} className={labelClass}>Note (optional)</label>
                <input id={id('note')} maxLength={300} value={note} onChange={(e) => setNote(e.target.value)} className={fieldClass} />
              </div>
            </div>
            {error && <Notice tone="error">{error}</Notice>}
            <Button type="submit" size="lg" disabled={saving} className="w-full">{saving ? 'Saving…' : `Register · ${formatZmw(price * quantity)}`}</Button>
          </form>
        )}
      </div>
    </article>
  )
}
