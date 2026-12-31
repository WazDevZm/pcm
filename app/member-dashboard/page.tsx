'use client'

import { useCallback, useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, Calendar, HandHeart, Heart, LayoutDashboard, LogOut, MapPin, MessageCircle, Palette, ShoppingBag, Users, type LucideIcon } from 'lucide-react'
import { useAuth } from '@/components/auth/AuthProvider'
import { PcmLogo } from '@/components/brand/PcmShield'
import { MemberPass } from '@/components/members/MemberPass'
import { MyDetails } from '@/components/members/MyDetails'
import { Button } from '@/components/ui/button'
import { Badge, IconTile, Notice, cardClass, cardHoverClass } from '@/components/ui/kit'
import { getMemberData, type MemberData } from '@/lib/data/admin'
import { getMyMembership, type MemberDetails } from '@/lib/data/members'
import { getMyRegistrations, type MyRegistration } from '@/lib/data/merch-calls'
import { cn } from '@/lib/utils'

const fmtDate = (d: string) => new Date(d).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const fmtTime = (d: Date) => d.toLocaleTimeString('en-GB', { hour: 'numeric', minute: '2-digit', hour12: true }).toUpperCase()

const ACTIONS: { label: string; href: string; icon: LucideIcon }[] = [
  { label: 'Ask for prayer', href: '/prayer-request', icon: Heart },
  { label: 'See events', href: '/events', icon: Calendar },
  { label: 'Talk to someone', href: '/counseling', icon: MessageCircle },
  { label: 'Get merch', href: '/merch', icon: ShoppingBag },
]

const tone = (status: string) =>
  /^(answered|completed|collected|paid|active)$/.test(status) ? 'success' : /^(cancelled|inactive|declined)$/.test(status) ? 'danger' : status === 'pending' ? 'gold' : 'navy'

type Request = { key: string; icon: LucideIcon; title: string; detail: string; status: string; date: string }

/** Prayer, counseling, volunteering and merch in one list, newest first */
function toRequests(data: MemberData, merch: MyRegistration[]): Request[] {
  return [
    ...data.prayers.map((p) => ({ key: `p${p.id}`, icon: Heart, title: p.request, detail: 'Prayer', status: p.status, date: p.created_at })),
    ...data.counseling.map((c) => ({
      key: `c${c.id}`, icon: MessageCircle, title: `${c.service_type} counseling`,
      detail: c.appointment_date ? `Appointment ${fmtDate(c.appointment_date)}` : 'Counseling', status: c.status, date: c.created_at,
    })),
    ...data.volunteering.map((v) => ({ key: `v${v.id}`, icon: HandHeart, title: v.role, detail: v.committee_name ?? 'Volunteering', status: v.status, date: v.created_at })),
    ...merch.map((r) => ({
      key: `m${r.id}`, icon: ShoppingBag, title: r.call?.title ?? 'Merch',
      detail: [`${r.quantity}×`, r.size, r.color, `K${(Number(r.unit_price_zmw) * r.quantity).toFixed(2)}`].filter(Boolean).join(' '), status: r.status, date: r.created_at,
    })),
    ...data.orders.map((o) => ({
      key: `o${o.id}`, icon: ShoppingBag, title: (Array.isArray(o.items) ? o.items : []).map((i) => `${i.quantity}× ${i.name}`).join(', ') || 'Merch order',
      detail: `${o.reference} · K${Number(o.total_zmw).toFixed(2)}`, status: o.status, date: o.created_at,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date))
}

/** The next event they said yes to, or this week's Sabbath worship */
function nextUp(rsvps: MemberData['rsvps']) {
  const now = new Date()
  const event = rsvps.find((e) => new Date(e.date) >= now)
  if (event) return { title: event.title, date: new Date(event.date), place: event.location, going: true }
  const sabbath = new Date(now)
  sabbath.setDate(now.getDate() + ((6 - now.getDay() + 7) % 7))
  sabbath.setHours(10, 0, 0, 0)
  if (sabbath < now) sabbath.setDate(sabbath.getDate() + 7)
  return { title: 'Sabbath worship', date: sabbath, place: 'On campus', going: false }
}

function NextUp({ rsvps }: { rsvps: MemberData['rsvps'] }) {
  const next = nextUp(rsvps)
  return (
    <section className="flex items-center gap-5 rounded-[1.75rem] bg-navy-soft p-5 sm:gap-7 sm:p-7">
      <div className="flex h-24 w-20 shrink-0 flex-col items-center justify-center rounded-3xl bg-white text-navy-deep sm:h-28 sm:w-24">
        <span className="text-sm font-semibold">{next.date.toLocaleDateString('en-GB', { weekday: 'short' })}</span>
        <span className="text-4xl font-bold leading-none tracking-tighter sm:text-5xl">{next.date.getDate()}</span>
        <span className="mt-1 text-sm text-muted-foreground">{next.date.toLocaleDateString('en-GB', { month: 'short' })}</span>
      </div>
      <div className="min-w-0">
        <p className="text-sm font-semibold text-navy">{next.going ? 'You’re going' : 'Next up'}</p>
        <h2 className="mt-1 text-balance text-2xl leading-tight text-navy-deep sm:text-3xl">{next.title}</h2>
        <p className="mt-2 flex flex-wrap items-center gap-x-2 text-muted-foreground">
          {fmtTime(next.date)}
          {next.place && <span className="inline-flex items-center gap-1"><MapPin className="h-4 w-4" /> {next.place}</span>}
        </p>
      </div>
    </section>
  )
}

function Bands({ bands }: { bands: MemberData['bands'] }) {
  return (
    <section className={cn(cardClass, 'p-6')}>
      <h2 className="mb-4 text-xl text-navy-deep">My bands</h2>
      {bands.length === 0 && <p className="mb-4 text-sm text-muted-foreground">There’s a team for you. Find people who love what you love.</p>}
      <ul className="space-y-2">
        {bands.map((b) => (
          <li key={b.id}>
            <Link href={b.slug ? `/bands/${b.slug}` : '/bands'} className="group flex min-h-12 items-center justify-between gap-3 rounded-2xl bg-canvas px-4 py-2 font-semibold transition-colors hover:bg-navy-soft">
              <span className="min-w-0 truncate">{b.name}</span>
              {b.role === 'member' ? <ArrowRight className="h-4 w-4 shrink-0 text-navy transition-transform group-hover:translate-x-0.5" /> : <Badge tone="gold">{b.role}</Badge>}
            </Link>
          </li>
        ))}
      </ul>
      <Button asChild variant={bands.length ? 'ghost' : 'default'} size="sm" className={bands.length ? 'mt-3' : ''}>
        <Link href="/bands"><Users /> {bands.length ? 'Find another' : 'Find my band'}</Link>
      </Button>
    </section>
  )
}

function Requests({ items }: { items: Request[] }) {
  const [all, setAll] = useState(false)
  if (items.length === 0) return null
  return (
    <section className={cn(cardClass, 'p-6')}>
      <h2 className="mb-2 text-xl text-navy-deep">My requests</h2>
      <ul className="divide-y divide-border">
        {(all ? items : items.slice(0, 4)).map((r) => (
          <li key={r.key} className="flex items-center gap-4 py-3.5">
            <IconTile icon={r.icon} />
            <div className="min-w-0 flex-1">
              <p className="line-clamp-2 leading-snug font-semibold first-letter:uppercase">{r.title}</p>
              <p className="text-sm leading-snug text-muted-foreground">{r.detail} · {fmtDate(r.date)}</p>
            </div>
            <Badge tone={tone(r.status)} className="shrink-0">{r.status}</Badge>
          </li>
        ))}
      </ul>
      {items.length > 4 && (
        <Button variant="ghost" size="sm" className="mt-2" onClick={() => setAll(!all)}>{all ? 'Show fewer' : `Show all ${items.length}`}</Button>
      )}
    </section>
  )
}

const bandName = (slug: string) => slug.replace(/-/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase())

export default function MemberDashboard() {
  const { user, profile, loading, isLeader, refreshProfile, signOut, isPublicity, managedBands } = useAuth()
  const router = useRouter()
  const [data, setData] = useState<MemberData | null>(null)
  const [error, setError] = useState('')
  /** undefined = not loaded, null = not registered yet */
  const [membership, setMembership] = useState<MemberDetails | null | undefined>(undefined)
  const [merch, setMerch] = useState<MyRegistration[]>([])
  const userId = user?.id

  useEffect(() => {
    if (!loading && !userId) router.push('/login?next=/member-dashboard')
  }, [userId, loading, router])

  const load = useCallback(async (id: string) => {
    try {
      const [activity, mine, registrations] = await Promise.all([
        getMemberData(id),
        getMyMembership(id).catch(() => undefined),
        getMyRegistrations(id).catch(() => []),
      ])
      setMerch(registrations)
      setMembership(mine)
      setData(activity)
      setError(activity.errors.length ? `We couldn’t load your ${activity.errors.join(', ')}. Please try again later.` : '')
    } catch {
      setError('We couldn’t load your activity. Please try again later.')
    }
  }, [])

  useEffect(() => {
    if (userId) load(userId)
  }, [userId, load])

  if (loading || !user) {
    return <div className="flex min-h-screen items-center justify-center bg-canvas text-muted-foreground">Loading…</div>
  }

  const name = profile?.name || user.email?.split('@')[0] || 'Member'
  const leads = isPublicity || managedBands.length > 0

  return (
    <div className="min-h-screen bg-canvas text-ink">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-5 sm:px-6">
        <Link href="/" aria-label="CBU SDA PCM home"><PcmLogo theme /></Link>
        <Button variant="ghost" onClick={async () => { await signOut(); router.push('/') }}><LogOut /> Sign out</Button>
      </header>

      <main className="mx-auto max-w-5xl space-y-5 px-4 pb-16 sm:px-6">
        <MemberPass
          person={{ id: user.id, name, avatar_url: profile?.avatar_url, created_at: profile?.created_at }}
          membership={membership === null && leads ? undefined : membership}
          onPhotoChange={refreshProfile}
        />

        {leads && (
          <nav aria-label="Leader tools" className="flex flex-wrap gap-2">
            {isPublicity && <Button asChild><Link href="/admin"><LayoutDashboard /> {isLeader ? 'Admin dashboard' : 'Website content'}</Link></Button>}
            {isPublicity && <Button asChild variant="outline"><Link href="/studio"><Palette /> Studio</Link></Button>}
            {managedBands.map((slug) => <Button key={slug} asChild variant="outline"><Link href={`/band-admin/${slug}`}>{bandName(slug)}</Link></Button>)}
          </nav>
        )}

        {error && <Notice>{error}</Notice>}

        {!data && !error && (
          <div className="grid animate-pulse gap-5 lg:grid-cols-[1.7fr_1fr]" aria-hidden>
            <div className="h-40 rounded-[1.75rem] bg-navy-soft" />
            <div className="h-40 rounded-[1.75rem] bg-navy-soft" />
          </div>
        )}

        {data && (
          <div className="grid items-start gap-5 lg:grid-cols-[1.7fr_1fr]">
            <div className="min-w-0 space-y-5">
              <NextUp rsvps={data.rsvps} />
              <nav aria-label="Quick actions" className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {ACTIONS.map(({ label, href, icon: Icon }) => (
                  <Link key={href} href={href} className={cn(cardClass, cardHoverClass, 'flex flex-col gap-5 p-4 font-semibold leading-tight text-navy-deep')}>
                    <Icon className="h-6 w-6 text-navy" strokeWidth={1.75} />
                    {label}
                  </Link>
                ))}
              </nav>
              <Requests items={toRequests(data, merch)} />
            </div>
            <div className="min-w-0 space-y-5">
              <Bands bands={data.bands} />
              <MyDetails userId={user.id} name={name} email={profile?.email || user.email || ''} phone={profile?.phone ?? ''} membership={membership} onSaved={refreshProfile} />
            </div>
          </div>
        )}

        <p className="pt-4 text-center text-sm text-muted-foreground">
          Only you and PCM leaders can see your photo and details. <Link href="/#contact" className="font-semibold text-navy underline underline-offset-4">Need help?</Link>
        </p>
      </main>
    </div>
  )
}
