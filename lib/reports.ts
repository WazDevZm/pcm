/**
 * Turns the raw figures into reports. The screen, the PDF and the CSV files all draw from the same
 * Report objects, so they can never disagree.
 */
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { OFFICE_LABEL } from '@/lib/brand'
import { CBU_SCHOOLS, CHURCH_STATUS_LABEL, GENDER_LABEL, RESIDENCE_LABEL, YEARS_OF_STUDY } from '@/lib/cbu'
import type { ReportData } from '@/lib/data/reports'

export type Bar = [label: string, value: number]
export type Stat = { label: string; value: string | number; note?: string }
/** bars: one row per category. columns: change over time */
export type Chart = { title: string; kind: 'bars' | 'columns'; data: Bar[] }
/** wide columns are kept out of the PDF, where they would not fit; the CSV always has them */
export type Column = { label: string; csvOnly?: boolean }
export type Table = { title: string; columns: Column[]; rows: (string | number)[][]; empty: string }
export type Report = { id: string; title: string; description: string; stats: Stat[]; charts: Chart[]; tables: Table[] }

export const PERIODS = [
  { id: 'all', label: 'All time' },
  { id: 'year', label: 'This year' },
  { id: '90', label: 'Last 90 days' },
  { id: '30', label: 'Last 30 days' },
] as const
export type PeriodId = (typeof PERIODS)[number]['id']

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate())

export function periodStart(id: PeriodId, now = new Date()): Date | null {
  if (id === 'all') return null
  if (id === 'year') return new Date(now.getFullYear(), 0, 1)
  const d = startOfDay(now)
  d.setDate(d.getDate() - (Number(id) - 1))
  return d
}

const date = (iso: string) => new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })
const words = (s: string) => s.replace(/_/g, ' ').replace(/^./, (c) => c.toUpperCase())
const money = (n: number) => `K${n.toLocaleString('en-GB', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
const cols = (...labels: string[]): Column[] => labels.map((label) => ({ label }))
/** Dashboard logins issued to leaders (scripts/admin/accounts.mjs), not people who signed up */
const isOfficeLogin = (email: string) => /@cbupcm\.online$/i.test(email)
const placeholder = (s?: string | null) => !s?.trim() || /\b(tbd|to be announced)\b/i.test(s)
const given = (s?: string | null) => (placeholder(s) ? '' : s!.trim())

function tally<T>(rows: T[], key: (r: T) => string | null | undefined, order?: readonly string[]): Bar[] {
  const n = new Map<string, number>(order?.map((o) => [o, 0]))
  for (const r of rows) {
    const k = key(r) || 'Not given'
    n.set(k, (n.get(k) ?? 0) + 1)
  }
  const out = [...n]
  return order ? out : out.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
}

/** Longest bars first, the tail folded into one row so nothing is silently dropped */
function top(bars: Bar[], max: number): Bar[] {
  if (bars.length <= max) return bars
  const rest = bars.slice(max - 1)
  return [...bars.slice(0, max - 1), [`${rest.length} others`, rest.reduce((n, b) => n + b[1], 0)]]
}

/** Sign-ups by day (30 days), week (90 days) or month, with empty periods kept in */
export function overTime(stamps: string[], period: PeriodId, now = new Date()): Chart {
  const times = stamps.map((s) => new Date(s)).sort((a, b) => a.getTime() - b.getTime())
  const from = periodStart(period, now)
  const edges: Date[] = []
  let title = 'Sign-ups by month'
  const short = (d: Date) => d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
  let label = (d: Date) => d.toLocaleDateString('en-GB', { month: 'short', year: '2-digit' })
  if (from && period !== 'year') {
    const step = period === '30' ? 1 : 7
    title = step === 1 ? 'Sign-ups by day' : 'Sign-ups by week (week starting)'
    label = short
    for (let d = new Date(from); d <= now; d = new Date(d.getFullYear(), d.getMonth(), d.getDate() + step)) edges.push(d)
  } else {
    const first = from ?? times[0] ?? now
    const start = new Date(first.getFullYear(), first.getMonth(), 1)
    const months = (now.getFullYear() - start.getFullYear()) * 12 + now.getMonth() - start.getMonth()
    if (months > 23) {
      title = 'Sign-ups by month, last 24 months'
      start.setMonth(start.getMonth() + months - 23)
    }
    for (let d = start; d <= now; d = new Date(d.getFullYear(), d.getMonth() + 1, 1)) edges.push(d)
  }
  return {
    title,
    kind: 'columns',
    data: edges.map((d, i): Bar => [label(d), times.filter((t) => t >= d && (i + 1 >= edges.length || t < edges[i + 1])).length]),
  }
}

export function buildReports(d: ReportData, period: PeriodId, now = new Date()): Report[] {
  const from = periodStart(period, now)
  const within = <T,>(rows: T[], when: (r: T) => string) => rows.filter((r) => !from || new Date(when(r)) >= from)
  const created = <T extends { created_at: string }>(rows: T[]) =>
    within(rows, (r) => r.created_at).sort((a, b) => b.created_at.localeCompare(a.created_at))
  const known = (label: string, value: string | number) => (d.missing.some((m) => m.startsWith(label)) ? '—' : value)

  const person = new Map(d.users.map((u) => [u.id, u]))
  const band = new Map(d.bands.map((b) => [b.id, b.name]))
  const bandName = (slug: string) => d.bands.find((b) => b.slug === slug)?.name ?? DEFAULT_BANDS.find((b) => b.slug === slug)?.name ?? words(slug.replace(/-/g, ' '))
  const registered = new Set(d.members.map((m) => m.user_id))

  const people = d.users.filter((u) => !isOfficeLogin(u.email))
  const signUps = created(people)
  const members = created(d.members)
  const unfinished = signUps.filter((u) => !registered.has(u.id))
  const joined = within(d.bandMembers, (r) => r.joined_at).sort((a, b) => b.joined_at.localeCompare(a.joined_at))
  const events = within(d.events, (e) => e.date).sort((a, b) => b.date.localeCompare(a.date))
  const upcoming = events.filter((e) => new Date(e.date) >= now)
  const rsvps = within(d.rsvps, (r) => r.registered_at).sort((a, b) => b.registered_at.localeCompare(a.registered_at))
  const rsvpCount = new Map<string, number>()
  for (const r of d.rsvps) rsvpCount.set(r.event_id, (rsvpCount.get(r.event_id) ?? 0) + 1)
  const prayers = created(d.prayers)
  const counseling = created(d.counseling)
  const volunteers = created(d.volunteers)
  const orders = created(d.orders)
  const registrations = created(d.registrations)
  const pledges = created(d.pledges)
  const posts = within(d.posts, (p) => p.published_at).sort((a, b) => b.published_at.localeCompare(a.published_at))

  const headsOf = (id: string) => d.bandHeads.filter((h) => h.committee_id === id).map((h) => person.get(h.user_id)).filter((u) => u != null)
  const noHead = d.bands.filter((b) => !headsOf(b.id).length && !given(b.leader_name))
  const leaders: (string | number)[][] = [
    ...Object.entries(OFFICE_LABEL).flatMap(([office, label]) =>
      d.users.filter((u) => u.office === office).map((u) => [u.name, label, u.email, u.phone ?? ''])
    ),
    ...d.users.filter((u) => !u.office && u.role !== 'student').map((u) => [u.name, u.role === 'admin' ? 'Admin' : 'PCM leader', u.email, u.phone ?? '']),
    ...d.bands.flatMap((b) => [
      ...(given(b.leader_name) ? [[given(b.leader_name), `${b.name}: ${given(b.leader_position) || 'leader'}`, given(b.leader_email), given(b.leader_phone)]] : []),
      ...headsOf(b.id).map((u) => [u.name, `${b.name}: dashboard login`, u.email, u.phone ?? '']),
    ]),
  ]

  const growth = overTime(signUps.map((u) => u.created_at), period, now)
  const bySchool: Chart = { title: 'Members by school', kind: 'bars', data: tally(members, (m) => m.school).filter(([, n]) => n) }
  const perBand: Chart = {
    title: 'Members in each band',
    kind: 'bars',
    data: d.bands.map((b): Bar => [b.name, joined.filter((m) => m.committee_id === b.id).length]).sort((a, b) => b[1] - a[1]),
  }
  const active = prayers.filter((p) => p.status === 'active').length
  const waiting = counseling.filter((c) => c.status === 'pending').length
  const newHelpers = volunteers.filter((v) => v.status === 'pending').length

  return [
    {
      id: 'overview',
      title: 'Overview',
      description: 'The main figures for the whole ministry.',
      stats: [
        { label: 'People signed up', value: known('accounts', signUps.length), note: 'Website and app accounts, without leader logins' },
        { label: 'Registered members', value: known('members', members.length), note: 'Gave their student details' },
        { label: 'Band memberships', value: known('band members', joined.length), note: `Across ${d.bands.length} bands and committees` },
        { label: 'Upcoming events', value: known('events', upcoming.length) },
        { label: 'Event sign-ups', value: known('event sign-ups', rsvps.length) },
        { label: 'Active prayer requests', value: known('prayer requests', active) },
        { label: 'Counseling waiting', value: known('counseling requests', waiting) },
        { label: 'Volunteers waiting', value: known('volunteers', newHelpers) },
      ],
      charts: [growth, bySchool, perBand],
      tables: [
        {
          title: 'Needs attention',
          columns: cols('What', 'How many', 'Where to go'),
          rows: [
            ['Signed up but gave no student details', unfinished.length, 'Accounts report'],
            ['Counseling requests waiting', waiting, 'Counseling'],
            ['Active prayer requests', active, 'Prayer requests'],
            ['Volunteers waiting for an answer', newHelpers, 'Volunteers'],
            ['Store orders waiting', orders.filter((o) => o.status === 'pending').length, 'Merch orders'],
            ['Bands with no leader recorded', noHead.length, 'Bands & committees'],
          ].filter(([, n]) => n),
          empty: 'Nothing is waiting.',
        },
      ],
    },
    {
      id: 'members',
      title: 'Members',
      description: 'Everyone who registered with their student details.',
      stats: [
        { label: 'Registered members', value: known('members', members.length) },
        { label: 'Female', value: known('members', members.filter((m) => m.gender === 'female').length) },
        { label: 'Male', value: known('members', members.filter((m) => m.gender === 'male').length) },
        { label: 'Baptised', value: known('members', members.filter((m) => m.church_status === 'baptised').length) },
      ],
      charts: [
        bySchool,
        { title: 'Most common programmes', kind: 'bars', data: top(tally(members, (m) => m.programme), 10) },
        { title: 'Year of study', kind: 'bars', data: tally(members, (m) => `Year ${m.year_of_study}`, YEARS_OF_STUDY.map((y) => `Year ${y}`)) },
        { title: 'Where members live', kind: 'bars', data: tally(members, (m) => RESIDENCE_LABEL[m.residence_type], Object.values(RESIDENCE_LABEL)) },
        { title: 'Church background', kind: 'bars', data: tally(members, (m) => m.church_status && CHURCH_STATUS_LABEL[m.church_status]) },
        { title: 'Bands members want to try', kind: 'bars', data: tally(members.flatMap((m) => m.band_interests ?? []), bandName) },
      ],
      tables: [
        {
          title: 'Member list',
          columns: [
            ...cols('Name', 'Student no.', 'Gender', 'Phone', 'Email'),
            ...cols('School', 'Programme', 'Year', 'Residence', 'Room'),
            { label: 'Church', csvOnly: true },
            { label: 'Home church', csvOnly: true },
            { label: 'Wants to try', csvOnly: true },
            ...cols('Registered'),
          ],
          rows: members.map((m) => [
            m.name, m.student_number, GENDER_LABEL[m.gender] ?? '', m.phone ?? '', m.email,
            m.school, m.programme, m.year_of_study, m.residence_name || RESIDENCE_LABEL[m.residence_type] || '', m.room_number ?? '',
            m.church_status ? CHURCH_STATUS_LABEL[m.church_status] : '', m.home_church ?? '', (m.band_interests ?? []).map(bandName).join('; '), date(m.created_at),
          ]),
          empty: 'No one registered in this period.',
        },
      ],
    },
    {
      id: 'leaders',
      title: 'Executive & leaders',
      description: 'Who holds each office and who leads each band. Always shown in full, whatever period you choose.',
      stats: [
        { label: 'Executive offices filled', value: known('accounts', new Set(d.users.map((u) => u.office).filter(Boolean)).size), note: `Of ${Object.keys(OFFICE_LABEL).length} offices` },
        { label: 'Bands and committees', value: d.bands.length },
        { label: 'With no leader recorded', value: known('band heads', noHead.length) },
      ],
      charts: [],
      tables: [
        { title: 'Executive, admins and band leaders', columns: cols('Name', 'Position', 'Email', 'Phone'), rows: leaders, empty: 'No leaders recorded yet.' },
        {
          title: 'Bands and committees',
          columns: cols('Band or committee', 'Leader', 'Members', 'Meets', 'Where'),
          rows: d.bands.map((b) => [
            b.name, given(b.leader_name) || headsOf(b.id).map((u) => u.name).join(', ') || 'None recorded',
            d.bandMembers.filter((m) => m.committee_id === b.id).length, given(b.meeting_time) || 'Not set', given(b.meeting_location) || 'Not set',
          ]),
          empty: 'No bands yet.',
        },
      ],
    },
    {
      id: 'bands',
      title: 'Bands & volunteers',
      description: 'Who joined each band, and who offered to help.',
      stats: [
        { label: 'Band memberships', value: known('band members', joined.length) },
        { label: 'People in a band', value: known('band members', new Set(joined.map((m) => m.user_id)).size), note: 'One person can join several' },
        { label: 'Volunteers', value: known('volunteers', volunteers.length) },
        { label: 'Volunteers waiting', value: known('volunteers', newHelpers) },
      ],
      charts: [perBand, { title: 'Volunteers by status', kind: 'bars', data: tally(volunteers, (v) => words(v.status), ['Pending', 'Active', 'Inactive']) }],
      tables: [
        {
          title: 'Band members',
          columns: cols('Band', 'Name', 'Email', 'Phone', 'Role', 'Joined'),
          rows: joined.map((m) => {
            const u = person.get(m.user_id)
            return [band.get(m.committee_id) ?? 'Unknown', u?.name ?? 'Unknown', u?.email ?? '', u?.phone ?? '', words(m.role || 'member'), date(m.joined_at)]
          }),
          empty: 'No one joined a band in this period.',
        },
        {
          title: 'Volunteers',
          columns: cols('Name', 'Email', 'Band', 'Role', 'Availability', 'Status', 'Applied'),
          rows: volunteers.map((v) => {
            const u = person.get(v.user_id)
            return [u?.name ?? 'Unknown', u?.email ?? '', (v.committee_id && band.get(v.committee_id)) || '', v.role, words(v.availability), words(v.status), date(v.created_at)]
          }),
          empty: 'No volunteer applications in this period.',
        },
      ],
    },
    {
      id: 'events',
      title: 'Events',
      description: 'Events on the website and who signed up for them.',
      stats: [
        { label: 'Events', value: known('events', events.length) },
        { label: 'Still to come', value: known('events', upcoming.length) },
        { label: 'Sign-ups', value: known('event sign-ups', rsvps.length) },
      ],
      charts: [
        { title: 'Most popular events (all sign-ups)', kind: 'bars', data: events.map((e): Bar => [e.title, rsvpCount.get(e.id) ?? 0]).sort((a, b) => b[1] - a[1]).slice(0, 10) },
        { title: 'Events by type', kind: 'bars', data: tally(events, (e) => words(e.category)) },
      ],
      tables: [
        {
          title: 'Event list',
          columns: cols('Event', 'Date', 'Place', 'Type', 'Signed up', 'Places'),
          rows: events.map((e) => [e.title, date(e.date), e.location, words(e.category), rsvpCount.get(e.id) ?? 0, e.max_attendees ?? 'No limit']),
          empty: 'No events in this period.',
        },
        {
          title: 'Who signed up',
          columns: cols('Event', 'Name', 'Email', 'Phone', 'Signed up'),
          rows: rsvps.map((r) => {
            const u = person.get(r.user_id)
            return [d.events.find((e) => e.id === r.event_id)?.title ?? 'Unknown', u?.name ?? 'Unknown', u?.email ?? '', u?.phone ?? '', date(r.registered_at)]
          }),
          empty: 'No event sign-ups in this period.',
        },
      ],
    },
    {
      id: 'care',
      title: 'Care',
      description: 'Numbers only. Names and what people wrote stay private and are never put in a report.',
      stats: [
        { label: 'Prayer requests', value: known('prayer requests', prayers.length), note: `${active} active` },
        { label: 'Counseling requests', value: known('counseling requests', counseling.length), note: `${waiting} waiting` },
        { label: 'Messages received', value: known('messages', created(d.messages).length), note: 'From the “Say hi” form' },
      ],
      charts: [
        { title: 'Prayer requests by status', kind: 'bars', data: tally(prayers, (p) => words(p.status), ['Active', 'Answered', 'Archived']) },
        { title: 'Prayer requests by topic', kind: 'bars', data: tally(prayers, (p) => words(p.category)) },
        { title: 'Counseling by status', kind: 'bars', data: tally(counseling, (c) => words(c.status), ['Pending', 'Scheduled', 'Completed']) },
        { title: 'Counseling by type', kind: 'bars', data: tally(counseling, (c) => words(c.service_type)) },
      ],
      tables: [],
    },
    {
      id: 'store',
      title: 'Store & giving',
      description: 'Merch orders and giving pledges. Cancelled orders are left out of the totals.',
      stats: [
        { label: 'Store orders', value: known('store orders', orders.length) },
        { label: 'Store order value', value: known('store orders', money(orders.filter((o) => o.status !== 'cancelled').reduce((n, o) => n + Number(o.total_zmw), 0))) },
        { label: 'Merch registrations', value: known('merch registrations', registrations.length) },
        {
          label: 'Merch registration value',
          value: known('merch registrations', money(registrations.filter((r) => r.status !== 'cancelled').reduce((n, r) => n + Number(r.unit_price_zmw) * r.quantity, 0))),
        },
        { label: 'Giving pledges', value: known('giving pledges', pledges.length) },
      ],
      charts: [
        { title: 'Store orders by status', kind: 'bars', data: tally(orders, (o) => words(o.status), ['Pending', 'Confirmed', 'Ready', 'Collected', 'Cancelled']) },
        { title: 'Merch registrations by status', kind: 'bars', data: tally(registrations, (r) => words(r.status), ['Pending', 'Paid', 'Collected', 'Cancelled']) },
      ],
      tables: [
        {
          title: 'Store orders',
          columns: cols('Reference', 'Name', 'Phone', 'Items', 'Total', 'Status', 'Ordered'),
          rows: orders.map((o) => [o.reference, o.customer_name, o.customer_phone, (o.items ?? []).map((i) => `${i.quantity} × ${i.name}`).join('; '), money(Number(o.total_zmw)), words(o.status), date(o.created_at)]),
          empty: 'No store orders in this period.',
        },
        {
          title: 'Merch registrations',
          columns: cols('Item', 'Name', 'Phone', 'Size', 'Colour', 'Quantity', 'Value', 'Status', 'Registered'),
          rows: registrations.map((r) => [
            d.calls.find((c) => c.id === r.call_id)?.title ?? 'Unknown', r.name, r.phone, r.size ?? '', r.color ?? '', r.quantity,
            money(Number(r.unit_price_zmw) * r.quantity), words(r.status), date(r.created_at),
          ]),
          empty: 'No merch registrations in this period.',
        },
        {
          title: 'Giving pledges',
          columns: cols('Purpose', 'Type', 'Amount entered', 'Status', 'Date'),
          rows: pledges.map((p) => [p.purpose, words(p.type), Number(p.amount).toFixed(2), words(p.status), date(p.created_at)]),
          empty: 'No pledges in this period.',
        },
      ],
    },
    {
      id: 'accounts',
      title: 'Accounts & website',
      description: 'Everyone who signed up, and what is published on the website.',
      stats: [
        { label: 'People signed up', value: known('accounts', signUps.length) },
        { label: 'No student details yet', value: known('accounts', unfinished.length), note: 'Signed up but did not finish' },
        { label: 'Leader logins', value: known('accounts', d.users.length - people.length), note: 'Not counted as sign-ups' },
        { label: 'Posts published', value: known('posts', posts.length) },
        { label: 'Gallery photos', value: known('gallery', created(d.gallery).length) },
        { label: 'Resources', value: known('resources', created(d.resources).length) },
      ],
      charts: [growth, { title: 'Posts by type', kind: 'bars', data: tally(posts, (p) => words(p.category)) }],
      tables: [
        {
          title: 'People who signed up',
          columns: cols('Name', 'Email', 'Phone', 'Access', 'Student details', 'Signed up'),
          rows: signUps.map((u) => [u.name, u.email, u.phone ?? '', u.office ? OFFICE_LABEL[u.office] : words(u.role), registered.has(u.id) ? 'Yes' : 'Not yet', date(u.created_at)]),
          empty: 'No one signed up in this period.',
        },
        {
          title: 'Posts',
          columns: cols('Title', 'Type', 'Published'),
          rows: posts.map((p) => [p.title, words(p.category), date(p.published_at)]),
          empty: 'No posts in this period.',
        },
      ],
    },
  ]
}
