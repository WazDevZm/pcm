/** Merch order calls: the Entrepreneurship Committee opens one, anyone registers a size and colour (migration 010). */
import type { SupabaseClient } from '@supabase/supabase-js'
import { supabase } from '@/lib/supabase'
import type { MerchColor, MerchSize } from '@/lib/merch-data'

export interface MerchCall {
  id: string
  title: string
  description: string
  price_zmw: number
  image_url: string | null
  sizes: MerchSize[]
  colors: MerchColor[]
  is_open: boolean
  closes_at: string | null
  created_at: string
}
export type MerchCallInput = Omit<MerchCall, 'id' | 'created_at'>

export const REGISTRATION_STATUSES = ['pending', 'paid', 'collected', 'cancelled'] as const
export type RegistrationStatus = (typeof REGISTRATION_STATUSES)[number]

export interface Registration {
  id: string
  call_id: string
  name: string
  phone: string
  size: string | null
  color: string | null
  quantity: number
  note: string | null
  unit_price_zmw: number
  status: RegistrationStatus
  created_at: string
}

function db() {
  if (!supabase) throw new Error('The database is not connected.')
  return supabase
}

const friendly = (message: string) =>
  /order call is closed|listed sizes|listed colours/i.test(message)
    ? message
    : /row-level security/i.test(message)
      ? 'Only the Entrepreneurship Committee and PCM leaders can do that.'
      : /merch_call.*(schema cache|does not exist)/i.test(message)
        ? 'Order calls aren’t set up in the database yet. Ask the developer to run migration 010.'
        : /phone/i.test(message)
          ? 'Enter a phone number we can reach you on.'
          : /fetch|network|load failed/i.test(message)
            ? 'We couldn’t reach the server. Check your internet connection and try again.'
            : message

async function run<T>(query: PromiseLike<{ data: T | null; error: { message: string } | null }>): Promise<T> {
  const { data, error } = await query
  if (error) throw new Error(friendly(error.message))
  return data as T
}

export const isCallOpen = (call: Pick<MerchCall, 'is_open' | 'closes_at'>) =>
  call.is_open && (!call.closes_at || new Date(call.closes_at).getTime() > Date.now())

/** Calls people can register for right now. An empty list if the database can't be read. */
export async function getOpenCalls(client: SupabaseClient | null): Promise<MerchCall[]> {
  if (!client) return []
  try {
    const { data } = await client.from('merch_calls').select('*').eq('is_open', true).order('created_at', { ascending: false })
    return ((data ?? []) as MerchCall[]).filter(isCallOpen)
  } catch {
    return []
  }
}

/** No .select(): visitors may add a registration but not read any back */
export const registerForCall = (input: { call_id: string; name: string; phone: string; size: string | null; color: string | null; quantity: number; note: string | null }) =>
  run(db().from('merch_call_orders').insert(input))

export const listCalls = () => run<MerchCall[]>(db().from('merch_calls').select('*').order('created_at', { ascending: false }))

const PAGE = 1000
export async function listRegistrations(callId: string): Promise<Registration[]> {
  const rows: Registration[] = []
  for (let from = 0; ; from += PAGE) {
    const page = await run<Registration[]>(
      db().from('merch_call_orders').select('*').eq('call_id', callId).order('created_at').order('id').range(from, from + PAGE - 1)
    )
    rows.push(...page)
    if (page.length < PAGE) return rows
  }
}

/** Row-level security silently skips rows you may not change, so ask for the row back to be sure */
async function changed(query: PromiseLike<{ data: { id: string }[] | null; error: { message: string } | null }>) {
  if (!(await run(query)).length) throw new Error('That change was not saved. It may have been deleted, or you may not have access.')
}
export const createCall = (input: MerchCallInput) => changed(db().from('merch_calls').insert(input).select('id'))
export const updateCall = (id: string, input: Partial<MerchCallInput>) => changed(db().from('merch_calls').update(input).eq('id', id).select('id'))
export const deleteCall = (id: string) => changed(db().from('merch_calls').delete().eq('id', id).select('id'))
export const setRegistrationStatus = (id: string, status: RegistrationStatus) =>
  changed(db().from('merch_call_orders').update({ status }).eq('id', id).select('id'))

export type MyRegistration = Registration & { call: { title: string } | null }
export const getMyRegistrations = (userId: string) =>
  run<MyRegistration[]>(
    db().from('merch_call_orders').select('*, call:merch_calls(title)').eq('user_id', userId).order('created_at', { ascending: false }) as any
  )
