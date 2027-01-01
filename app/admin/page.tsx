'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import {
  ArrowRight,
  BookOpen,
  Calendar,
  Contact,
  FileText,
  HandHeart,
  Heart,
  Image as ImageIcon,
  Mail,
  MessageCircle,
  Plus,
  ShieldCheck,
  ShoppingBag,
  Terminal,
  Upload,
  UserPlus,
  Users,
  type LucideIcon,
} from 'lucide-react'
import { AdminPage } from '@/components/admin/kit'
import { ReportsDashboard } from '@/components/admin/ReportsDashboard'
import { useAuth } from '@/components/auth/AuthProvider'
import { Badge, IconTile, Notice, cardClass, cardHoverClass } from '@/components/ui/kit'
import { Button } from '@/components/ui/button'
import { getAdminCounts, type AdminCounts, type AdminCountKey } from '@/lib/data/admin'
import { getAllBandAdmins, getMemberCounts, type PersonRow } from '@/lib/data/queues'
import { listMembers, type DirectoryMember } from '@/lib/data/members'
import { CBU_SCHOOLS, RESIDENCE_LABEL, YEARS_OF_STUDY } from '@/lib/cbu'
import { getBands } from '@/lib/bands'
import type { Band } from '@/lib/supabase'
import { OFFICE_LABEL } from '@/lib/brand'
import { cn } from '@/lib/utils'

type Tile = { key: AdminCountKey; label: string; icon: LucideIcon; href: string; attention?: boolean }

const LEADER_TILES: Tile[] = [
  { key: 'users', label: 'Accounts', icon: Users, href: '/admin/users' },
  { key: 'upcomingEvents', label: 'Upcoming events', icon: Calendar, href: '/admin/events' },
  { key: 'posts', label: 'Posts', icon: FileText, href: '/admin/content' },
  { key: 'pendingPrayers', label: 'Active prayers', icon: Heart, href: '/admin/prayers', attention: true },
  { key: 'pendingCounseling', label: 'Pending counseling', icon: MessageCircle, href: '/admin/counseling', attention: true },
  { key: 'pendingVolunteers', label: 'Pending volunteers', icon: HandHeart, href: '/admin/volunteers', attention: true },
  { key: 'pendingOrders', label: 'Pending orders', icon: ShoppingBag, href: '/admin/orders', attention: true },
  { key: 'messages', label: 'Messages', icon: Mail, href: '/admin/messages' },
]

const CONTENT_TILES: Tile[] = [
  { key: 'posts', label: 'Posts & news', icon: FileText, href: '/admin/content' },
  { key: 'upcomingEvents', label: 'Upcoming events', icon: Calendar, href: '/admin/events' },
  { key: 'gallery', label: 'Gallery photos', icon: ImageIcon, href: '/admin/gallery' },
  { key: 'resources', label: 'Resources', icon: BookOpen, href: '/admin/resources' },
]

const PUBLISH = [
  { label: 'New post', href: '/admin/content/new', icon: Plus },
  { label: 'New event', href: '/admin/events/new', icon: Calendar },
  { label: 'Upload photos', href: '/admin/gallery/upload', icon: Upload },
  { label: 'New resource', href: '/admin/resources/new', icon: BookOpen },
]

function StatTile({ tile, value }: { tile: Tile; value: number | null | undefined }) {
  const hot = tile.attention && (value ?? 0) > 0
  return (
    <Link
      href={tile.href}
      className={cn(cardClass, cardHoverClass, 'p-5 flex flex-col gap-3', hot && 'bg-gold-soft border-gold/60')}
    >
      <IconTile icon={tile.icon} className={hot ? 'bg-gold text-ink' : undefined} />
      <span className="font-display text-3xl leading-none text-ink">{value === undefined ? '…' : value ?? '—'}</span>
      <span className="text-sm text-muted-foreground">{tile.label}</span>
    </Link>
  )
}

type Shortcut = { label: string; href: string; icon: LucideIcon }
const REGISTER: Shortcut = { label: 'Register a member', href: '/admin/members/new', icon: UserPlus }
const DIRECTORY: Shortcut = { label: 'Member directory', href: '/admin/members', icon: Contact }
const ROLES: Shortcut = { label: 'Users & roles', href: '/admin/users', icon: ShieldCheck }
const HEADS: Shortcut = { label: 'Assign band heads', href: '/admin/bands', icon: Users }

/** What each office sees first on its panel */
const OFFICE_PANEL: Record<string, { description: string; shortcuts: Shortcut[]; bandsFirst?: boolean }> = {
  chairperson: {
    description: 'The whole ministry in one place: members, care, bands and what needs you today. Gold tiles have items waiting.',
    shortcuts: [REGISTER, DIRECTORY, HEADS, ROLES],
  },
  vice_chairperson: {
    description: 'Bands, their heads and the people waiting for care. Gold tiles have items waiting.',
    shortcuts: [HEADS, DIRECTORY, { label: 'Counseling', href: '/admin/counseling', icon: MessageCircle }, { label: 'Volunteers', href: '/admin/volunteers', icon: HandHeart }],
    bandsFirst: true,
  },
  developer: {
    description: 'Accounts, access and system health, plus everything the leadership sees.',
    shortcuts: [{ label: 'System checks', href: '/admin/developer', icon: Terminal }, ROLES, DIRECTORY, REGISTER],
  },
}

function MembershipOverview() {
  const [members, setMembers] = useState<DirectoryMember[] | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    listMembers()
      .then(setMembers)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load members'))
  }, [])

  const count = (test: (m: DirectoryMember) => boolean) => (members ?? []).filter(test).length
  const groups: { title: string; rows: [string, number][] }[] = [
    { title: 'By school', rows: CBU_SCHOOLS.map((s): [string, number] => [s, count((m) => m.school === s)]).filter(([, n]) => n > 0).sort((a, b) => b[1] - a[1]) },
    { title: 'By year', rows: YEARS_OF_STUDY.map((y) => [`Year ${y}`, count((m) => m.year_of_study === y)]) },
    { title: 'By residence', rows: Object.entries(RESIDENCE_LABEL).map(([k, v]) => [v, count((m) => m.residence_type === k)]) },
  ]

  return (
    <section className="mt-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <h2 className="text-2xl text-ink">
          {members?.length ? `${members.length} registered ${members.length === 1 ? 'member' : 'members'}` : 'Registered members'}
        </h2>
        <Link href="/admin/members" className="text-sm font-semibold text-navy hover:underline">Open directory</Link>
      </div>
      {error ? (
        <Notice tone="error">Could not load members: {error}</Notice>
      ) : !members ? (
        <p className="text-muted-foreground">Loading…</p>
      ) : members.length === 0 ? (
        <Notice>No one has registered yet. Share the Join page, or register a member yourself.</Notice>
      ) : (
        <div className="grid gap-4 lg:grid-cols-[1.6fr_1fr_1fr]">
          {groups.map((g) => (
            <div key={g.title} className={cn(cardClass, 'p-5')}>
              <h3 className="font-bold text-ink">{g.title}</h3>
              <dl className="mt-3 divide-y divide-border text-sm">
                {g.rows.map(([label, n]) => (
                  <div key={label} className="flex justify-between gap-4 py-2">
                    <dt className="text-muted-foreground">{label}</dt>
                    <dd className="font-bold tabular-nums text-ink">{n}</dd>
                  </div>
                ))}
              </dl>
            </div>
          ))}
        </div>
      )}
    </section>
  )
}

function BandsOverview() {
  const [bands, setBands] = useState<Band[] | null>(null)
  const [heads, setHeads] = useState<Record<string, PersonRow[]>>({})
  const [members, setMembers] = useState<Record<string, number>>({})

  useEffect(() => {
    getBands().then(setBands)
    getAllBandAdmins().then(setHeads).catch(() => {})
    getMemberCounts().then(setMembers).catch(() => {})
  }, [])

  return (
    <section className="mt-12">
      <div className="mb-4 flex items-end justify-between gap-4">
        <div>
          <p className="eyebrow text-navy mb-1">Oversight</p>
          <h2 className="text-2xl text-ink">Bands & committees</h2>
        </div>
        <Link href="/admin/bands" className="text-sm font-semibold text-navy hover:underline">
          Assign heads →
        </Link>
      </div>
      <div className={cn(cardClass, 'overflow-hidden')}>
        <div className="hidden md:grid grid-cols-[1.4fr_1.4fr_0.6fr_auto] gap-4 border-b border-border bg-canvas px-5 py-3 text-xs font-bold uppercase tracking-wider text-muted-foreground">
          <span>Band</span>
          <span>Head(s)</span>
          <span>Members</span>
          <span />
        </div>
        {!bands ? (
          <p className="px-5 py-8 text-center text-muted-foreground">Loading…</p>
        ) : (
          <ul className="divide-y divide-border">
            {bands.map((b) => {
              const h = heads[b.id] ?? []
              return (
                <li key={b.id} className="grid gap-2 px-5 py-4 md:grid-cols-[1.4fr_1.4fr_0.6fr_auto] md:items-center md:gap-4">
                  <div>
                    <p className="font-bold text-ink">{b.name}</p>
                    <p className="text-xs text-muted-foreground">{b.meeting_time}</p>
                  </div>
                  <div className="text-sm">
                    {h.length ? (
                      h.map((p) => (
                        <p key={p.id} className="truncate">
                          {p.name} <span className="text-muted-foreground">· {p.email}</span>
                        </p>
                      ))
                    ) : (
                      <Badge tone="gold">No head assigned</Badge>
                    )}
                  </div>
                  <p className="text-sm">
                    <span className="font-display text-xl text-ink">{members[b.id] ?? 0}</span>
                    <span className="md:hidden text-muted-foreground"> members</span>
                  </p>
                  <Button asChild size="sm" variant="outline">
                    <Link href={`/band-admin/${b.slug}`}>
                      Dashboard <ArrowRight />
                    </Link>
                  </Button>
                </li>
              )
            })}
          </ul>
        )}
      </div>
    </section>
  )
}

export default function AdminHome() {
  const { profile } = useAuth()
  return profile?.office === 'elder' ? <ReportsDashboard home /> : <AdminDashboard />
}

function AdminDashboard() {
  const { profile, isLeader } = useAuth()
  const [counts, setCounts] = useState<AdminCounts | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    getAdminCounts()
      .then(setCounts)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load counts'))
  }, [])

  const first = (profile?.name || 'there').split(' ')[0]
  const office = profile?.office ? OFFICE_LABEL[profile.office] : null
  const panel = profile?.office ? OFFICE_PANEL[profile.office] : undefined
  const tiles = isLeader ? LEADER_TILES : CONTENT_TILES

  return (
    <AdminPage
      eyebrow={office ?? (isLeader ? 'PCM leadership' : 'Publicity Committee')}
      title={`Welcome, ${first}`}
      description={
        panel?.description ??
        (isLeader
          ? 'Everything that needs your attention across the ministry. Gold tiles have items waiting.'
          : 'You run what visitors see. Posts, events, photos and resources you publish appear on the landing page, across the website and in the mobile app.')
      }
      actions={
        !isLeader || profile?.office ? (
          <>
            {PUBLISH.slice(0, 2).map((p) => (
              <Button key={p.href} asChild variant={p.href.includes('content') ? 'default' : 'outline'}>
                <Link href={p.href}>
                  <p.icon /> {p.label}
                </Link>
              </Button>
            ))}
          </>
        ) : undefined
      }
    >
      {error && <Notice tone="error" className="mb-6">{error}</Notice>}

      <div className={cn('grid gap-4', isLeader ? 'grid-cols-2 lg:grid-cols-4' : 'grid-cols-2 lg:grid-cols-4')}>
        {tiles.map((t) => (
          <StatTile key={t.key + t.href} tile={t} value={counts ? counts[t.key] : undefined} />
        ))}
      </div>

      {isLeader && (
        <nav aria-label="Shortcuts" className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {(panel?.shortcuts ?? [REGISTER, DIRECTORY]).map((s) => (
            <Link key={s.href} href={s.href} className="flex items-center gap-3 rounded-2xl bg-navy p-4 font-semibold text-white transition-colors hover:bg-navy-deep">
              <s.icon className="h-5 w-5 text-gold" /> {s.label}
            </Link>
          ))}
        </nav>
      )}

      {!isLeader && (
        <section className="mt-10">
          <h2 className="text-2xl text-ink mb-4">Publish</h2>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            {PUBLISH.map((p) => (
              <Link key={p.href} href={p.href} className={cn(cardClass, cardHoverClass, 'flex items-center gap-3 p-4')}>
                <IconTile icon={p.icon} />
                <span className="font-semibold text-ink">{p.label}</span>
              </Link>
            ))}
          </div>
          <Notice className="mt-6">
            Where things appear: <b>events</b> show on the landing page (next three) and the Events page; <b>posts</b> show
            under “Latest news” on the landing page and on News; <b>photos</b> in Gallery; <b>resources</b> in Resources.
          </Notice>
        </section>
      )}

      {isLeader && (
        <div className="flex flex-col">
          <div className={panel?.bandsFirst ? 'order-2' : undefined}><MembershipOverview /></div>
          <BandsOverview />
        </div>
      )}
    </AdminPage>
  )
}
