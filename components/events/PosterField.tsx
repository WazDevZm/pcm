'use client'

import { useId, useState } from 'react'
import { ImagePlus, Loader2 } from 'lucide-react'
import { toast } from 'sonner'
import { Button } from '@/components/ui/button'
import { uploadMedia } from '@/lib/data/admin'
import { shrinkImage } from '@/lib/shrink-image'
import { cn } from '@/lib/utils'

/** Add, change or remove an event's poster. `compact` is the version used beside an event in a list. */
export function PosterField({ value, onChange, compact, title, onBusy }: {
  value: string | null | undefined
  /** May save straight away; a thrown error is shown and the old poster stays */
  onChange: (url: string | null) => void | Promise<void>
  compact?: boolean
  /** Event name, for screen readers in a list */
  title?: string
  onBusy?: (busy: boolean) => void
}) {
  const id = useId()
  const [busy, setBusy] = useState(false)

  const run = async (job: () => Promise<void>) => {
    setBusy(true)
    onBusy?.(true)
    try {
      await job()
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Could not save the poster')
    } finally {
      setBusy(false)
      onBusy?.(false)
    }
  }

  const pick = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    run(async () => {
      await onChange(await uploadMedia(await shrinkImage(file), 'events'))
      toast.success(compact ? 'Poster saved' : 'Poster added')
    })
  }

  const Icon = busy ? Loader2 : ImagePlus
  const action = value ? 'Change poster' : 'Add poster'

  return (
    <div className={cn('flex items-center', compact ? 'gap-3' : 'gap-4')}>
      <input id={id} type="file" accept="image/*" onChange={pick} disabled={busy} className="peer sr-only" aria-label={`${action}${title ? ` for ${title}` : ''}`} />
      <label
        htmlFor={id}
        className={cn(
          'flex shrink-0 cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-navy/25 bg-navy-soft text-navy transition-colors hover:border-navy peer-focus-visible:ring-4 peer-focus-visible:ring-navy/25',
          compact ? 'h-20 w-16' : 'h-40 w-32',
          value && 'border-solid border-border'
        )}
      >
        {value && !busy ? (
          // eslint-disable-next-line @next/next/no-img-element -- preview of an uploaded file
          <img src={value} alt="" className="h-full w-full object-cover" />
        ) : (
          <Icon className={cn('h-6 w-6', busy && 'animate-spin')} />
        )}
      </label>
      <div className="min-w-0">
        {!compact && (
          <>
            <p className="font-semibold text-ink">Poster or flyer (optional)</p>
            <p className="mb-2 mt-0.5 text-sm text-muted-foreground">A JPG or PNG. Tall posters look best.</p>
          </>
        )}
        <div className="flex flex-wrap items-center gap-x-1">
          <label htmlFor={id} className="inline-flex min-h-9 cursor-pointer items-center rounded-full text-sm font-semibold text-navy underline-offset-4 hover:underline">
            {busy ? 'Saving…' : action}
          </label>
          {value && !busy && (
            <Button type="button" variant="ghost" size="sm" className="text-muted-foreground" onClick={() => run(async () => onChange(null))}>
              Remove
            </Button>
          )}
        </div>
      </div>
    </div>
  )
}
