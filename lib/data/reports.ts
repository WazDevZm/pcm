/** Raw figures behind the leadership reports (/admin/reports). Row security decides what each leader can read. */
import { supabase } from '@/lib/supabase'
import type { Band, Event, User } from '@/lib/supabase'
import { getBands } from '@/lib/bands'
import { listMembers, type DirectoryMember } from '@/lib/data/members'

type Stamped = { created_at: string }

export interface ReportData {
  users: User[]
  members: DirectoryMember[]
  bands: Band[]
  bandMembers: { committee_id: string; user_id: string; role: string | null; joined_at: string }[]
  bandHeads: { committee_id: string; user_id: string }[]
  events: Event[]
  rsvps: { event_id: string; user_id: string; registered_at: string }[]
  /** Prayer and counselling text and names are never loaded here: reports only count them */
  prayers: (Stamped & { status: string; category: string })[]
  counseling: (Stamped & { status: string; service_type: string })[]
  volunteers: (Stamped & { user_id: string; committee_id: string | null; role: string; availability: string; status: string })[]
  messages: Stamped[]
  orders: (Stamped & { reference: string; customer_name: string; customer_phone: string; items: { name: string; quantity: number }[]; total_zmw: number; status: string })[]
  registrations: (Stamped & { call_id: string; name: string; phone: string; size: string | null; color: string | null; quantity: number; unit_price_zmw: number; status: string })[]
  calls: { id: string; title: string }[]
  pledges: (Stamped & { amount: number; type: string; purpose: string; status: string })[]
  posts: { title: string; category: string; published_at: string }[]
  gallery: Stamped[]
  resources: Stamped[]
  /** Parts that could not be read, so a gap is never shown as a zero */
  missing: string[]
}

const PAGE = 1000

async function all<T>(table: string, columns: string, key = 'id'): Promise<T[]> {
  if (!supabase) throw new Error('The database is not connected.')
  const rows: T[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase.from(table).select(columns).order(key).range(from, from + PAGE - 1)
    if (error) throw new Error(error.message)
    rows.push(...((data ?? []) as T[]))
    if (!data || data.length < PAGE) return rows
  }
}

export async function getReportData(isAdmin: boolean): Promise<ReportData> {
  const missing: string[] = []
  const part = <T,>(label: string, rows: Promise<T[]>) =>
    rows.catch((): T[] => {
      missing.push(label)
      return []
    })

  const [users, members, bands, bandMembers, bandHeads, events, rsvps, prayers, counseling, volunteers, messages, orders, registrations, calls, pledges, posts, gallery, resources] =
    await Promise.all([
      part('accounts', all<User>('users', '*')),
      part('members', listMembers()),
      getBands(),
      part('band members', all<ReportData['bandMembers'][0]>('committee_members', 'committee_id, user_id, role, joined_at')),
      part('band heads', all<ReportData['bandHeads'][0]>('band_admins', 'committee_id, user_id')),
      part('events', all<Event>('events', '*')),
      part('event sign-ups', all<ReportData['rsvps'][0]>('event_attendees', 'event_id, user_id, registered_at')),
      part('prayer requests', all<ReportData['prayers'][0]>('prayer_requests', 'status, category, created_at')),
      part('counseling requests', all<ReportData['counseling'][0]>('counseling_requests', 'status, service_type, created_at')),
      part('volunteers', all<ReportData['volunteers'][0]>('volunteers', 'user_id, committee_id, role, availability, status, created_at')),
      part('messages', all<Stamped>('contact_submissions', 'created_at')),
      part('store orders', all<ReportData['orders'][0]>('orders', 'reference, customer_name, customer_phone, items, total_zmw, status, created_at')),
      part('merch registrations', all<ReportData['registrations'][0]>('merch_call_orders', 'call_id, name, phone, size, color, quantity, unit_price_zmw, status, created_at')),
      part('merch calls', all<ReportData['calls'][0]>('merch_calls', 'id, title')),
      // Only admins may read pledges; for anyone else the database would answer with an empty list
      isAdmin
        ? part('giving pledges', all<ReportData['pledges'][0]>('donations', 'amount, type, purpose, status, created_at'))
        : part('giving pledges (admins only)', Promise.reject<ReportData['pledges']>(new Error('Admins only'))),
      part('posts', all<ReportData['posts'][0]>('posts', 'title, category, published_at')),
      part('gallery', all<Stamped>('gallery_items', 'created_at')),
      part('resources', all<Stamped>('resources', 'created_at')),
    ])

  return { users, members, bands, bandMembers, bandHeads, events, rsvps, prayers, counseling, volunteers, messages, orders, registrations, calls, pledges, posts, gallery, resources, missing }
}
