'use client'

import { useState } from 'react'
import Link from 'next/link'
import { Pencil } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { cardClass, fieldClass, labelClass } from '@/components/ui/kit'
import { RESIDENCE_LABEL } from '@/lib/cbu'
import { updateMyProfile } from '@/lib/data/admin'
import type { MemberDetails } from '@/lib/data/members'
import { cn } from '@/lib/utils'

/** Contact details. Registered members edit everything on /register; leaders without a student record edit name and phone here. */
export function MyDetails({ userId, name, email, phone, membership, onSaved }: {
  userId: string
  name: string
  email: string
  phone: string
  membership: MemberDetails | null | undefined
  onSaved: () => Promise<void>
}) {
  const [editing, setEditing] = useState(false)
  const [saving, setSaving] = useState(false)

  const save = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const newName = String(form.get('name')).trim()
    if (!newName) return
    setSaving(true)
    try {
      await updateMyProfile(userId, { name: newName, phone: String(form.get('phone')).trim() || null })
      await onSaved()
      toast.success('Your details are updated')
      setEditing(false)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not update your details')
    } finally {
      setSaving(false)
    }
  }

  const rows = [
    ['Email', email],
    ['Phone', phone || 'Not added'],
    ...(membership
      ? [['Where I stay', [membership.residence_name || RESIDENCE_LABEL[membership.residence_type], membership.room_number && `Room ${membership.room_number}`].filter(Boolean).join(', ')]]
      : []),
  ]

  return (
    <section className={cn(cardClass, 'p-6')}>
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-xl text-navy-deep">My details</h2>
        {membership ? (
          <Button asChild variant="outline" size="sm"><Link href="/register"><Pencil /> Edit</Link></Button>
        ) : (
          !editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)}><Pencil /> Edit</Button>
        )}
      </div>
      {editing ? (
        <form onSubmit={save} className="space-y-4">
          <div>
            <label htmlFor="name" className={labelClass}>Name</label>
            <input id="name" name="name" required maxLength={120} pattern=".*\S.*" autoComplete="name" defaultValue={name} className={fieldClass} />
          </div>
          <div>
            <label htmlFor="phone" className={labelClass}>Phone</label>
            <input id="phone" name="phone" type="tel" maxLength={20} autoComplete="tel" defaultValue={phone} className={fieldClass} />
          </div>
          <div className="flex justify-end gap-2">
            <Button type="button" variant="ghost" onClick={() => setEditing(false)}>Cancel</Button>
            <Button type="submit" disabled={saving}>{saving ? 'Saving…' : 'Save'}</Button>
          </div>
        </form>
      ) : (
        <dl className="space-y-3 text-sm">
          {rows.map(([k, v]) => (
            <div key={k}>
              <dt className="text-muted-foreground">{k}</dt>
              <dd className="break-words font-semibold">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
