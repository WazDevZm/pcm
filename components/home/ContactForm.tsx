'use client'

import { useState } from 'react'
import { CheckCircle2, Send } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Notice, fieldClass, labelClass } from '@/components/ui/kit'
import { cn } from '@/lib/utils'

export function ContactForm() {
  const [sent, setSent] = useState(false)
  const [error, setError] = useState('')
  const [sending, setSending] = useState(false)

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    setSending(true)
    setError('')
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: form.get('name'), email: form.get('email'), message: form.get('message') }),
      })
      const json = await res.json().catch(() => ({}))
      if (!res.ok) throw new Error(json.error || 'Could not send your message')
      setSent(true)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not send your message')
    } finally {
      setSending(false)
    }
  }

  if (sent) {
    return (
      <div role="status" className="fold-down py-14 text-center">
        <CheckCircle2 className="mx-auto h-12 w-12 text-success" strokeWidth={1.5} />
        <p className="mt-4 font-display text-2xl font-bold">Message sent</p>
        <p className="mt-2 text-muted-foreground">Thank you. Our team will get back to you soon.</p>
      </div>
    )
  }

  return (
    <form onSubmit={submit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="name" className={labelClass}>Name</label>
          <input id="name" name="name" required autoComplete="name" className={fieldClass} />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input id="email" name="email" type="email" required autoComplete="email" className={fieldClass} />
        </div>
      </div>
      <div>
        <label htmlFor="message" className={labelClass}>Message</label>
        <textarea id="message" name="message" required rows={5} className={cn(fieldClass, 'resize-none py-3')} />
      </div>
      {error && <Notice tone="error">{error}</Notice>}
      <Button type="submit" size="lg" disabled={sending} className="w-full sm:w-auto">
        <Send /> {sending ? 'Sending…' : 'Send message'}
      </Button>
    </form>
  )
}
