'use client'

import { useEffect, useRef, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, EyeOff, MapPin, User } from 'lucide-react'
import { ProductPhoto } from '@/components/merch/ProductPhoto'
import { Reveal } from '@/components/ui/reveal'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { formatZmw, type MerchProduct } from '@/lib/merch-data'
import { cn } from '@/lib/utils'

function Tile({ title, text, className, children, dark, delay }: { title: string; text: string; className: string; children: React.ReactNode; dark?: boolean; delay?: number }) {
  return (
    <Reveal delay={delay} className={cn('relative isolate flex flex-col overflow-hidden rounded-[1.75rem] p-6 sm:p-7', className)}>
      <h3 className="text-2xl font-bold tracking-tight">{title}</h3>
      <p className={cn('mt-1.5 max-w-sm leading-relaxed', dark ? 'text-white/75' : 'text-ink/70')}>{text}</p>
      <div className="mt-6 flex flex-1 flex-col justify-end">{children}</div>
    </Reveal>
  )
}

const Go = ({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) => (
  <Link href={href} className={cn('group inline-flex min-h-11 items-center gap-2 font-semibold', className)}>
    {children} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
  </Link>
)

// ───────── This week ─────────
const DAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
type Gathering = { title: string; time: string; place?: string; href: string }

const minutes = (time: string) => {
  const m = time.match(/(\d+):(\d+)\s*(AM|PM)/i)
  return m ? (Number(m[1]) % 12) * 60 + Number(m[2]) + (m[3].toUpperCase() === 'PM' ? 720 : 0) : 0
}

/** Weekly gatherings by weekday, read from each band's "Wednesdays, 7:00 PM" meeting time */
const WEEK: Gathering[][] = DAYS.map((day) => {
  const list: Gathering[] = DEFAULT_BANDS.filter((b) => b.meeting_time.startsWith(day)).map((b) => ({
    title: b.name,
    time: b.meeting_time.match(/\d+:\d+\s*(?:AM|PM)/i)?.[0] ?? '',
    place: b.meeting_location,
    href: `/bands/${b.slug}`,
  }))
  if (day === 'Saturday') list.push({ title: 'Sabbath worship', time: '10:00 AM', place: 'All students welcome', href: '/programs' })
  return list.sort((a, b) => minutes(a.time) - minutes(b.time))
})

function WeekTile() {
  const [day, setDay] = useState(6)
  const [today, setToday] = useState<number | null>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  // The weekday comes from the visitor's clock, so it is only known in the browser
  useEffect(() => {
    const now = new Date().getDay()
    setToday(now)
    setDay(now)
  }, [])

  const onKeyDown = (e: React.KeyboardEvent) => {
    const step = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? 6 : 0
    if (!step) return
    e.preventDefault()
    const next = (day + step) % 7
    setDay(next)
    tabs.current[next]?.focus()
  }

  return (
    <Tile dark className="bg-navy-deep text-white lg:col-span-7 lg:row-span-2" title="What’s on this week" text="Tap a day, pick something and just show up. Bring a friend.">
      <div className="mx-auto w-full max-w-lg rounded-3xl bg-white p-3 text-ink shadow-2xl shadow-black/40">
        <div role="tablist" aria-label="Day of the week" onKeyDown={onKeyDown} className="grid grid-cols-7 gap-1">
          {DAYS.map((name, i) => (
            <button
              key={name}
              ref={(el) => {
                tabs.current[i] = el
              }}
              id={`day-tab-${i}`}
              role="tab"
              type="button"
              aria-selected={i === day}
              aria-controls="day-panel"
              aria-label={i === today ? `${name}, today` : name}
              tabIndex={i === day ? 0 : -1}
              onClick={() => setDay(i)}
              className={cn('flex flex-col items-center gap-1.5 rounded-2xl py-2.5 text-sm font-semibold transition-colors', i === day ? 'bg-navy text-white' : 'hover:bg-navy-soft')}
            >
              {name.slice(0, 3)}
              <span className={cn('h-1.5 w-1.5 rounded-full', WEEK[i].length ? 'bg-gold' : 'bg-transparent')} aria-hidden />
            </button>
          ))}
        </div>
        <div id="day-panel" role="tabpanel" aria-labelledby={`day-tab-${day}`} className="mt-2 min-h-[14.5rem]">
          <p className="px-3 py-2 text-sm text-muted-foreground">{day === today ? 'Today' : DAYS[day]}</p>
          <ul key={day} className="space-y-1.5">
            {WEEK[day].length === 0 && <li className="fold-down rounded-2xl bg-canvas px-4 py-5 text-sm text-muted-foreground">Nothing regular on this day. Rest up, or message a friend from your band.</li>}
            {WEEK[day].map((g, i) => (
              <li key={g.title} className="fold-down" style={{ animationDelay: `${i * 70}ms` }}>
                <Link href={g.href} className="group flex items-center gap-4 rounded-2xl bg-canvas px-4 py-3 transition-colors hover:bg-navy-soft">
                  <span className="w-[4.75rem] shrink-0 text-sm font-semibold tabular-nums text-navy">{g.time}</span>
                  <span className="min-w-0 flex-1">
                    <span className="block font-semibold leading-tight">{g.title}</span>
                    <span className="mt-0.5 flex items-center gap-1 text-sm text-muted-foreground"><MapPin className="h-3.5 w-3.5 shrink-0" />{g.place}</span>
                  </span>
                  <ArrowRight className="h-4 w-4 shrink-0 text-navy transition-transform group-hover:translate-x-1" />
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </Tile>
  )
}

// ───────── Find a band ─────────
const LOVES: [string, string][] = [
  ['Sharing my faith', 'witnessing-band'],
  ['Singing', 'music-committee'],
  ['Drama and art', 'creativity-arts-band'],
  ['Digging into the Bible', 'bible-study-band'],
  ['Helping people', 'welfare-band'],
  ['Business', 'entrepreneurship-committee'],
  ['Cooking', 'catering-committee'],
  ['Design and photos', 'publicity-committee'],
  ['Fitness and health', 'health-band'],
]

function MatchTile() {
  const [pick, setPick] = useState(0)
  const band = DEFAULT_BANDS.find((b) => b.slug === LOVES[pick][1])
  return (
    <Tile delay={100} className="bg-gold text-ink lg:col-span-5" title="Find your band" text="What do you love doing?">
      <div className="flex flex-wrap gap-2">
        {LOVES.map(([label], i) => (
          <button key={label} type="button" aria-pressed={i === pick} onClick={() => setPick(i)} className={cn('rounded-full px-3.5 py-2 text-sm font-semibold transition-colors', i === pick ? 'bg-navy-deep text-white' : 'bg-white/45 hover:bg-white/75')}>
            {label}
          </button>
        ))}
      </div>
      <div aria-live="polite">
        <Link key={pick} href={`/bands/${LOVES[pick][1]}`} className="fold-down group mt-5 flex items-center justify-between gap-4 rounded-2xl bg-white px-5 py-4">
          <span><span className="block text-sm text-muted-foreground">You’d fit in the</span><span className="block text-lg font-bold leading-tight">{band?.name}</span></span>
          <ArrowRight className="h-5 w-5 shrink-0 text-navy transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
    </Tile>
  )
}

// ───────── Prayer ─────────
function PrayerTile() {
  const [hidden, setHidden] = useState(true)
  const Icon = hidden ? EyeOff : User
  return (
    <Tile dark delay={200} className="bg-navy text-white lg:col-span-5" title="Need prayer?" text="Share it with your name, or keep it anonymous. We’ll pray with you.">
      <button type="button" role="switch" aria-checked={hidden} onClick={() => setHidden(!hidden)} className="flex w-full items-center justify-between gap-4 rounded-2xl bg-white/10 px-5 py-4 text-left transition-colors hover:bg-white/15">
        <span className="flex items-center gap-3">
          <span className="flex h-10 w-10 items-center justify-center rounded-full bg-gold text-ink"><Icon className="h-5 w-5" /></span>
          <span><span className="block font-semibold">{hidden ? 'Anonymous' : 'With my name'}</span><span className="block text-sm text-white/70">{hidden ? 'Nobody sees who sent it' : 'The prayer team knows it’s you'}</span></span>
        </span>
        <span className={cn('flex h-7 w-12 shrink-0 rounded-full p-1 transition-colors', hidden ? 'bg-gold' : 'bg-white/25')}>
          <span className={cn('h-5 w-5 rounded-full bg-white transition-transform', hidden && 'translate-x-5')} />
        </span>
      </button>
      <Go href="/prayer-request" className="mt-4 self-start text-gold">Send a prayer request</Go>
    </Tile>
  )
}

/** Things you can do here. Several tiles work right on the page. */
export function Tiles({ products }: { products: MerchProduct[] }) {
  const merch = [...products].filter((p) => p.inStock && p.image).sort((a, b) => Number(b.featured ?? false) - Number(a.featured ?? false)).slice(0, 3)
  return (
    <div className="grid gap-4 lg:grid-cols-12">
      <WeekTile />
      <MatchTile />
      <PrayerTile />

      <Tile className="min-h-[24rem] bg-navy-soft text-ink lg:col-span-4" title="Rough week?" text="School, relationships, faith or anything else. Talk to someone. It stays private.">
        <ul className="mb-4 space-y-2">
          {['Exams are getting to me', 'I miss home', 'I have questions about God'].map((t, i) => (
            <li key={t} className={cn('w-fit rounded-2xl bg-white px-4 py-2.5 text-sm', i === 1 ? 'ml-auto rounded-br-sm' : 'rounded-bl-sm')}>{t}</li>
          ))}
        </ul>
        <Go href="/counseling" className="self-start text-navy">Talk to someone</Go>
      </Tile>

      <Tile delay={100} className="border border-border bg-white text-ink lg:col-span-8" title="Wear it on campus" text="Merch run by our Entrepreneurship Committee. Order here, collect at CBU.">
        {merch.length > 0 && (
          <ul className="grid grid-cols-3 gap-2 sm:gap-4">
            {merch.map((p) => (
              <li key={p.id}>
                <Link href={`/merch/${p.slug}`} className="group block">
                  <span className="relative block aspect-square overflow-hidden rounded-2xl sm:aspect-[5/4]">
                    <ProductPhoto src={p.image} sizes="(min-width: 1024px) 22vw, 33vw" className="transition-transform duration-700 group-hover:scale-105" />
                  </span>
                  <span className="mt-2.5 block truncate text-sm font-semibold sm:text-base">{p.name}</span>
                  <span className="block text-sm text-muted-foreground">{formatZmw(p.priceZmw)}</span>
                </Link>
              </li>
            ))}
          </ul>
        )}
        <Go href="/merch" className="mt-3 self-start text-navy">Open the store</Go>
      </Tile>

      <Tile dark className="min-h-[24rem] text-white lg:col-span-7" title="Tell someone about Jesus" text="The Witnessing Band goes out every Friday at 6:00 PM. New to it? You’ll learn as you go.">
        <Image src="/Features/KCM_0729.jpg" alt="" fill sizes="(min-width: 1024px) 58vw, 100vw" className="-z-20 object-cover" />
        <span className="absolute inset-0 -z-10 bg-gradient-to-b from-navy-deep via-navy-deep/40 to-navy-deep" />
        <Go href="/bands/witnessing-band" className="self-start text-gold">Meet the Witnessing Band</Go>
      </Tile>

      <Tile delay={100} className="min-h-[24rem] bg-navy-soft text-ink lg:col-span-5" title="See what you missed" text="Photos and stories from worship, outreach and hangouts.">
        <div aria-hidden className="relative mx-auto mb-4 h-44 w-full max-w-sm">
          {[['/Slider/KCM_0681.jpg', 'left-0 top-3 -rotate-6'], ['/Slider/KCM_0669.jpg', 'right-0 top-0 rotate-6'], ['/Slider/KCM_0799.jpg', 'left-1/2 top-6 -translate-x-1/2']].map(([src, at]) => (
            <span key={src} className={cn('absolute h-36 w-36 overflow-hidden rounded-2xl border-4 border-white shadow-lg', at)}>
              <Image src={src} alt="" fill sizes="150px" className="object-cover" />
            </span>
          ))}
        </div>
        <Go href="/gallery" className="self-start text-navy">Open the gallery</Go>
      </Tile>
    </div>
  )
}
