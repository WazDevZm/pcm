'use client'

import { useEffect, useRef, useState } from 'react'
import { Calendar, Check, MapPin } from 'lucide-react'
import { PcmShield } from '@/components/brand/PcmShield'
import { cn } from '@/lib/utils'

const STEPS = [
  ['Join PCM', 'Tell us your name, programme and where you stay.'],
  ['Pick a band', 'One is enough. You can change your mind later.'],
  ['Save your spot', 'RSVP for an event so we know you’re coming.'],
  ['Show up', 'Come as you are, and bring a friend.'],
]

const field = (label: string, value: string) => (
  <span key={label} className="block rounded-xl bg-canvas px-4 py-2.5"><span className="block text-xs text-muted-foreground">{label}</span><span className="block font-semibold">{value}</span></span>
)

const SCENES = [
  <div key="join" className="w-72 rounded-[2.25rem] bg-navy-deep p-3 shadow-2xl ring-1 ring-white/10"><div className="space-y-2 rounded-[1.6rem] bg-white p-5"><PcmShield className="mx-auto h-14" /><p className="pb-1 text-center text-xl font-bold">Join PCM</p>{field('School', 'School of Engineering')}{field('Year of study', 'Year 2')}<span className="block rounded-full bg-gold py-3 text-center font-semibold">Create my account</span></div></div>,
  <div key="band" className="w-80 space-y-3">{['Bible Study Band', 'Witnessing Band', 'Creativity & Arts Band'].map((n, i) => <div key={n} className={cn('flex items-center gap-4 rounded-2xl bg-white p-4', i === 1 ? 'scale-105 shadow-2xl ring-4 ring-gold' : 'opacity-50')}><span className={cn('flex h-11 w-11 items-center justify-center rounded-full font-bold', i === 1 ? 'bg-gold' : 'bg-navy-soft text-navy')}>{i === 1 ? <Check className="h-5 w-5" /> : n[0]}</span><b>{n}</b></div>)}</div>,
  <div key="rsvp" className="w-80 overflow-hidden rounded-3xl bg-white shadow-2xl"><div className="bg-gold px-6 py-5"><p className="text-sm font-semibold">Saturday</p><p className="text-2xl font-bold tracking-tight">Sabbath worship</p></div><div className="space-y-3 border-t-2 border-dashed border-navy/20 p-6"><p className="flex items-center gap-2"><Calendar className="h-4 w-4 text-navy" /> 10:00 AM</p><p className="flex items-center gap-2"><MapPin className="h-4 w-4 text-navy" /> On campus</p><p className="flex items-center justify-center gap-2 rounded-full bg-success-soft py-3 font-semibold text-success"><Check className="h-4 w-4" /> You’re going</p></div></div>,
  <div key="in" className="w-72 rounded-3xl bg-white p-8 text-center shadow-2xl"><PcmShield className="mx-auto h-24" /><p className="mt-5 text-3xl font-bold tracking-tight">You’re in!</p><p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-navy px-4 py-1.5 text-sm font-semibold text-white"><Check className="h-4 w-4 text-gold" /> PCM member</p></div>,
]

/** Joining, followed step by step as the page scrolls */
export function JoinStory() {
  const ref = useRef<HTMLElement>(null)
  const [progress, setProgress] = useState(0)

  useEffect(() => {
    let frame = 0
    const look = () => {
      frame = 0
      const el = ref.current
      if (!el) return
      const room = el.offsetHeight - window.innerHeight
      setProgress(Math.min(1, Math.max(0, -el.getBoundingClientRect().top / room)))
    }
    const on = () => {
      frame ||= requestAnimationFrame(look)
    }
    look()
    window.addEventListener('scroll', on, { passive: true })
    window.addEventListener('resize', on)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('scroll', on)
      window.removeEventListener('resize', on)
    }
  }, [])

  const step = Math.min(3, Math.floor(progress * 4))
  const jump = (i: number) => {
    const el = ref.current
    if (el) window.scrollTo({ top: el.getBoundingClientRect().top + window.scrollY + ((el.offsetHeight - window.innerHeight) * (i + 0.5)) / 4, behavior: 'smooth' })
  }

  return (
    <section ref={ref} id="join" data-nav="How to join" className="relative h-[320svh] bg-navy text-white">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden bg-[radial-gradient(50%_70%_at_95%_100%,rgba(217,164,65,0.5),transparent_70%),radial-gradient(60%_80%_at_0%_0%,#2a51a3,transparent_70%)] pb-6 pt-24">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-5 sm:px-6 lg:grid-cols-2 lg:gap-16">
          <div>
            <h2 className="text-balance text-3xl leading-[1.08] md:text-5xl lg:text-6xl">From new face to family</h2>
            <ol className="relative mt-6 lg:mt-12 lg:space-y-2">
              <span aria-hidden className="absolute bottom-6 left-[1.1rem] top-6 hidden w-0.5 bg-white/20 lg:block">
                <span className="block h-full origin-top bg-gold" style={{ transform: `scaleY(${progress})` }} />
              </span>
              {STEPS.map(([title, text], i) => (
                <li key={title} className={i === step ? undefined : 'max-lg:sr-only'}>
                  <button type="button" aria-current={i === step ? 'step' : undefined} onClick={() => jump(i)} className="relative flex w-full items-start gap-5 rounded-2xl py-2.5 text-left">
                    <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-sm font-bold transition-all duration-300', i <= step ? 'bg-gold text-ink' : 'bg-[#3d61b0]', i === step && 'scale-110')}>
                      {i < step ? <Check className="h-4 w-4" /> : i + 1}
                    </span>
                    <span className={cn('pt-1 transition-opacity duration-300', i !== step && 'opacity-65')}>
                      <b className="block text-lg font-semibold lg:text-xl">{title}</b>
                      <span className="mt-0.5 block text-white/80">{text}</span>
                    </span>
                  </button>
                </li>
              ))}
            </ol>
            <span aria-hidden className="mt-4 block h-1 overflow-hidden rounded-full bg-white/20 lg:hidden">
              <span className="block h-full origin-left bg-gold" style={{ transform: `scaleX(${progress})` }} />
            </span>
          </div>
          <div aria-hidden className="grid h-[23rem] place-items-center text-ink lg:h-[32rem] lg:scale-110">
            <div key={step} className="rise-in">{SCENES[step]}</div>
          </div>
        </div>
      </div>
    </section>
  )
}
