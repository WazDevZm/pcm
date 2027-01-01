'use client'

import { useEffect, useRef, useState } from 'react'
import { Camera, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { getAvatarLink, removeAvatar, uploadAvatar } from '@/lib/data/avatar'

const initials = (name: string) => name.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('')

/** The member's photo on their pass; tap it to add or change it */
export function ProfilePhoto({ userId, name, path, onChange }: { userId: string; name: string; path: string | null | undefined; onChange: () => Promise<void> }) {
  const input = useRef<HTMLInputElement>(null)
  const [link, setLink] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    let active = true
    getAvatarLink(path).then((url) => active && setLink(url)).catch(() => active && setLink(null))
    return () => {
      active = false
    }
  }, [path])

  const run = async (change: () => Promise<void>, done: string) => {
    setBusy(true)
    try {
      await change()
      await onChange()
      toast.success(done)
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save your photo')
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="shrink-0 text-center">
      <button
        type="button"
        onClick={() => input.current?.click()}
        disabled={busy}
        aria-label={path ? 'Change your photo' : 'Add your photo'}
        className="group relative block h-24 w-24 rounded-[1.75rem] outline-none min-[380px]:h-28 min-[380px]:w-28 focus-visible:ring-4 focus-visible:ring-gold sm:h-36 sm:w-36"
      >
        <span className="flex h-full w-full items-center justify-center overflow-hidden rounded-[1.75rem] bg-white/10 text-4xl font-bold tracking-tight text-white ring-2 ring-white/20">
          {link ? (
            // eslint-disable-next-line @next/next/no-img-element -- short-lived private link, already 512 px
            <img src={link} alt={`${name}`} className="h-full w-full object-cover" onError={() => setLink(null)} />
          ) : (
            initials(name) || <Camera className="h-8 w-8" />
          )}
        </span>
        <span className="absolute -bottom-2 -right-2 flex h-11 w-11 items-center justify-center rounded-full border-4 border-navy bg-gold text-ink transition-transform group-hover:scale-110">
          {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Camera className="h-4 w-4" />}
        </span>
      </button>
      <input
        ref={input}
        type="file"
        accept="image/*"
        className="sr-only"
        tabIndex={-1}
        aria-hidden
        onChange={(e) => {
          const file = e.target.files?.[0]
          e.target.value = ''
          if (file) run(() => uploadAvatar(userId, file, path), 'Looking good! Photo saved')
        }}
      />
      {path && (
        <button
          type="button"
          disabled={busy}
          onClick={() => run(() => removeAvatar(userId, path), 'Photo removed')}
          className="mt-3 min-h-8 text-xs font-medium text-white/70 underline-offset-4 hover:text-white hover:underline"
        >
          Remove photo
        </button>
      )}
    </div>
  )
}
