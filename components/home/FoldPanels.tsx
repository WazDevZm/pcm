'use client'

import { useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, Plus } from 'lucide-react'
import { cn } from '@/lib/utils'

const PANELS = [
  { who: 'First years', title: 'Meet your people', body: 'New city, new course, new everything. Start here and you won’t do it alone.', href: '/register', cta: 'Join PCM', image: '/Slider/KCM_0549.jpg', position: '45% 35%' },
  { who: 'Seekers', title: 'Ask the hard questions', body: 'Read the Bible with other students, at your own pace. Wednesdays at 7:00 PM.', href: '/bands/bible-study-band', cta: 'Bible Study Band', image: '/Slider/KCM_0799.jpg', position: '52% 40%' },
  { who: 'Doers', title: 'Put your gifts to work', body: 'Sing, cook, design, sell, teach or go on missions. Lead something before you graduate.', href: '/bands', cta: 'See the bands', image: '/Slider/KCM_0669.jpg', position: '50% 30%' },
]

/** Three photos side by side. The one you point at, tap or tab to opens up. */
export function FoldPanels() {
  const [active, setActive] = useState(0)
  return (
    <div className="flex h-[44rem] flex-col gap-3 lg:h-[36rem] lg:flex-row lg:gap-4">
      {PANELS.map((p, i) => {
        const open = i === active
        return (
          <div
            key={p.who}
            onPointerEnter={(e) => e.pointerType === 'mouse' && setActive(i)}
            className={cn('relative isolate min-h-0 min-w-0 basis-0 overflow-hidden rounded-[1.75rem] text-white transition-[flex-grow] duration-700 ease-[cubic-bezier(0.25,0.9,0.3,1)]', open ? 'grow-[3]' : 'grow')}
          >
            <Image src={p.image} alt="" fill sizes="(min-width: 1024px) 60vw, 100vw" style={{ objectPosition: p.position }} className={cn('-z-20 object-cover transition-transform duration-1000', open ? 'scale-100' : 'scale-110')} />
            <span className={cn('absolute inset-0 -z-10 bg-gradient-to-t transition-opacity duration-500', open ? 'from-navy-deep via-navy-deep/50 via-45% to-transparent' : 'from-navy-deep/90 to-navy/50')} />
            <div className="absolute inset-x-0 bottom-0 p-6 lg:p-9">
              <button type="button" aria-expanded={open} onClick={() => setActive(i)} onFocus={() => setActive(i)} className="flex w-full items-center justify-between gap-3 text-left text-lg font-semibold after:absolute after:inset-0">
                <span className={cn('whitespace-nowrap', open && 'text-gold')}>{p.who}</span>
                <Plus className={cn('h-5 w-5 shrink-0 transition-all duration-500', open && 'rotate-45 opacity-0')} />
              </button>
              <div className={cn('grid transition-[grid-template-rows,opacity,visibility] duration-500', open ? 'visible grid-rows-[1fr] opacity-100' : 'invisible grid-rows-[0fr] opacity-0')}>
                <div className="min-h-0 overflow-hidden">
                  <p className="pt-2 text-3xl font-bold tracking-tight lg:w-[34rem] lg:text-5xl">{p.title}</p>
                  <p className="mt-3 max-w-lg leading-relaxed text-white/85 lg:w-[30rem]">{p.body}</p>
                  <Link href={p.href} className="group relative z-10 mt-3 inline-flex min-h-11 items-center gap-2 font-semibold text-gold">
                    {p.cta} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Link>
                </div>
              </div>
            </div>
          </div>
        )
      })}
    </div>
  )
}
