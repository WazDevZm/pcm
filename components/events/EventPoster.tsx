'use client'

import { useRef, useState } from 'react'
import { X } from 'lucide-react'

/** The poster beside an event. Tap to see all of it. */
export function EventPoster({ src, title }: { src: string; title: string }) {
  const dialog = useRef<HTMLDialogElement>(null)
  const [broken, setBroken] = useState(false)
  if (broken) return null

  return (
    <div className="shrink-0 sm:w-52 lg:w-60">
      <button
        type="button"
        onClick={() => dialog.current?.showModal()}
        aria-label={`See the poster for ${title}`}
        className="group block aspect-[4/3] w-full overflow-hidden rounded-3xl bg-navy-soft outline-none focus-visible:ring-4 focus-visible:ring-gold sm:aspect-[4/5]"
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- already shrunk when it was uploaded */}
        <img src={src} alt="" loading="lazy" onError={() => setBroken(true)} className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.03]" />
      </button>
      <dialog
        ref={dialog}
        aria-label={`Poster for ${title}`}
        onClick={(e) => e.target === e.currentTarget && dialog.current?.close()}
        className="m-auto max-h-[92dvh] max-w-[94vw] overflow-visible bg-transparent p-0 backdrop:bg-navy-deep/85"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={`Poster for ${title}`} loading="lazy" className="max-h-[88dvh] w-auto max-w-full rounded-2xl" />
        <button type="button" onClick={() => dialog.current?.close()} aria-label="Close poster" className="absolute right-3 top-3 flex h-11 w-11 items-center justify-center rounded-full bg-navy-deep text-white outline-none focus-visible:ring-4 focus-visible:ring-gold">
          <X className="h-5 w-5" />
        </button>
      </dialog>
    </div>
  )
}
