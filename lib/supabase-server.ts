import { createClient, type SupabaseClient } from '@supabase/supabase-js'
import { FRONTEND_ONLY } from './config'
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseReady } from '@/utils/supabase/env'

/** Signed-out client for public content, so those pages can be cached. See utils/supabase/server.ts for a signed-in one. */
export function createServerSupabase(): SupabaseClient | null {
  return isSupabaseConfigured() ? createClient(SUPABASE_URL, SUPABASE_KEY, { auth: { persistSession: false } }) : null
}

export function isSupabaseConfigured(): boolean {
  return !FRONTEND_ONLY && isSupabaseReady
}
