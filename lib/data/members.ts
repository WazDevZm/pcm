/** Member registration and the leadership-only member directory (public.member_profiles) */
import { SUPABASE_KEY, SUPABASE_URL } from '@/utils/supabase/env'
import { createClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { ChurchStatus, Gender, ResidenceType } from '@/lib/cbu'

export interface MemberDetails {
  student_number: string
  gender: Gender
  school: string
  programme: string
  year_of_study: number
  residence_type: ResidenceType
  residence_name: string | null
  room_number: string | null
  church_status: ChurchStatus | null
  home_church: string | null
  /** Slugs of bands the member would like to hear from */
  band_interests: string[]
}

export type MemberAccount = { name: string; phone: string }

export type DirectoryMember = MemberDetails & {
  user_id: string
  created_at: string
  name: string
  email: string
  phone: string | null
}

function db() {
  if (!supabase) throw new Error('The database is not connected.')
  return supabase
}

/** Signing up normally switches this browser to the new account; this client never stores its session */
const throwawayClient = () =>
  createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false, storageKey: 'pcm-register-other' },
  })

const friendly = (message: string) =>
  /member_profiles_student_number/i.test(message)
    ? 'That student number is already registered. Sign in instead, or ask a PCM leader for help.'
    : /fetch|network|load failed/i.test(message)
      ? 'We couldn’t reach the server. Check your internet connection and try again.'
      : message

/**
 * Create the account. The details travel as sign-up metadata and a database trigger saves them,
 * because there is no session yet when email confirmation is on.
 */
export async function registerMember(
  email: string,
  password: string,
  account: MemberAccount,
  details: MemberDetails,
  /** keepSession: a leader is registering someone else, so sign up on a throwaway client */
  { keepSession = false } = {}
) {
  const client = keepSession ? throwawayClient() : db()
  const { data, error } = await client.auth.signUp({
    email,
    password,
    options: {
      data: { full_name: account.name, phone: account.phone, member: details },
      emailRedirectTo: `${window.location.origin}/auth/callback`,
    },
  })
  if (error) throw new Error(/already registered/i.test(error.message) ? 'That email already has an account. Sign in instead.' : friendly(error.message))
  // Supabase hides existing accounts by returning a user with no identities
  if (data.user && data.user.identities?.length === 0) throw new Error('That email already has an account. Sign in instead.')
  return { signedIn: Boolean(data.session) }
}

/** For people who already have an account and are adding or changing their details */
export async function saveMyMembership(userId: string, account: MemberAccount, details: MemberDetails) {
  const client = db()
  const saved = await client.from('member_profiles').upsert({ user_id: userId, ...details }, { onConflict: 'user_id' })
  if (saved.error) throw new Error(friendly(saved.error.message))
  const { error } = await client.from('users').update(account).eq('id', userId)
  if (error) throw new Error(friendly(error.message))
}

export async function getMyMembership(userId: string): Promise<MemberDetails | null> {
  const { data, error } = await db().from('member_profiles').select('*').eq('user_id', userId).maybeSingle()
  if (error) throw new Error(friendly(error.message))
  return data as MemberDetails | null
}

const PAGE = 1000

/** Everyone in the directory. Row security returns rows to leaders and admins only. */
export async function listMembers(): Promise<DirectoryMember[]> {
  const rows: DirectoryMember[] = []
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db()
      .from('member_profiles')
      .select('*, user:users(name, email, phone)')
      .order('created_at', { ascending: false })
      .order('user_id')
      .range(from, from + PAGE - 1)
    if (error) throw new Error(friendly(error.message))
    for (const { user, ...details } of (data ?? []) as any[]) {
      const u = Array.isArray(user) ? user[0] : user
      rows.push({ ...details, name: u?.name ?? 'Unnamed', email: u?.email ?? '', phone: u?.phone ?? null })
    }
    if (!data || data.length < PAGE) return rows
  }
}

const csvCell = (value: unknown) => {
  let s = value == null ? '' : String(value)
  // A leading = + - @ would run as a formula when the file is opened in Excel
  if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
  return `"${s.replace(/"/g, '""')}"`
}

export const toCsv = (header: string[], rows: unknown[][]) =>
  '\uFEFF' + [header, ...rows].map((r) => r.map(csvCell).join(',')).join('\r\n')
