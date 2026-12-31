'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, ChevronLeft, ChevronRight, Clock } from 'lucide-react'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { resolveImage } from '@/lib/site-images'
import { cn } from '@/lib/utils'

const LAST = DEFAULT_BANDS.length - 1

/** Every band and committee as a slide. Swipe, use the arrows or choose a name. */
export function BandTour() {
  const [n, setN] = useState(0)
  const track = useRef<HTMLUListElement>(null)
  const tabs = useRef<HTMLDivElement>(null)

  const go = (to: number) => {
    const el = track.current
    const slide = el?.children[(to + LAST + 1) % (LAST + 1)] as HTMLElement | undefined
    if (el && slide) el.scrollTo({ left: slide.offsetLeft - (el.clientWidth - slide.offsetWidth) / 2, behavior: 'smooth' })
  }

  const onScroll = () => {
    const el = track.current
    if (!el) return
    const middle = el.scrollLeft + el.clientWidth / 2
    const near = [...el.children].map((c) => Math.abs((c as HTMLElement).offsetLeft + (c as HTMLElement).offsetWidth / 2 - middle))
    setN(near.indexOf(Math.min(...near)))
  }

  // Keep the chosen name in view without moving the page
  useEffect(() => {
    const row = tabs.current
    const tab = row?.children[n] as HTMLElement | undefined
    if (row && tab) row.scrollTo({ left: tab.offsetLeft - (row.clientWidth - tab.offsetWidth) / 2, behavior: 'smooth' })
  }, [n])

  return (
    <div>
      <div className="mx-auto max-w-7xl px-5 sm:px-6">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <h2 className="max-w-lg text-balance text-4xl leading-[1.08] text-navy-deep lg:text-6xl">Find your crew</h2>
          <div className="flex gap-2">
            <button type="button" aria-label="Previous band" onClick={() => go(n - 1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-white text-navy-deep transition-colors hover:bg-white/70"><ChevronLeft className="h-5 w-5" /></button>
            <button type="button" aria-label="Next band" onClick={() => go(n + 1)} className="flex h-12 w-12 items-center justify-center rounded-full bg-navy-deep text-white transition-colors hover:bg-navy"><ChevronRight className="h-5 w-5" /></button>
          </div>
        </div>
        <div ref={tabs} className="relative mt-8 flex gap-1 overflow-x-auto pb-1 [scrollbar-width:none]">
          {DEFAULT_BANDS.map((b, i) => (
            <button key={b.slug} type="button" aria-current={i === n ? 'true' : undefined} onClick={() => go(i)} className={cn('shrink-0 rounded-full px-5 py-2.5 text-sm font-semibold transition-colors', i === n ? 'bg-navy text-white' : 'text-navy-deep hover:bg-white/60')}>
              {b.name}
            </button>
          ))}
        </div>
      </div>

      <ul ref={track} onScroll={onScroll} className="relative mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto px-[7.5vw] pb-2 [scrollbar-width:none] lg:px-[max(1.5rem,calc((100vw-64rem)/2))]">
        {DEFAULT_BANDS.map((b, i) => (
          <li key={b.slug} className={cn('relative isolate flex h-[30rem] w-[85vw] max-w-5xl shrink-0 snap-center flex-col justify-end overflow-hidden rounded-[1.75rem] p-6 text-white transition-[opacity,transform] duration-500 md:p-10 lg:w-[64rem]', i !== n && 'scale-95 opacity-60')}>
            <Image src={resolveImage(b.hero_image_url, i)} alt="" fill sizes="(min-width: 1024px) 64rem, 85vw" className="-z-20 object-cover object-[50%_30%]" />
            <span className="absolute inset-0 -z-10 bg-gradient-to-t from-navy-deep via-navy-deep/50 to-transparent" />
            <h3 className="text-3xl font-bold tracking-tight md:text-5xl">{b.name}</h3>
            <p className="mt-3 max-w-xl leading-relaxed text-white/85">{b.description}</p>
            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-3">
              <Link href={`/bands/${b.slug}`} tabIndex={i === n ? undefined : -1} className="group inline-flex h-11 items-center gap-2 rounded-full bg-gold px-5 text-sm font-semibold text-ink">
                Open band <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
              </Link>
              <span className="flex items-center gap-2 text-sm text-white/85"><Clock className="h-4 w-4 text-gold" />{b.meeting_time.startsWith('To be') ? 'Meeting time coming soon' : b.meeting_time}</span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}
