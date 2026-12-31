/** NEXT_PUBLIC_ values must be written out in full for Next.js to include them in the browser code */
export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? ''
export const SUPABASE_KEY =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? ''

export const isSupabaseReady = Boolean(SUPABASE_URL && SUPABASE_KEY && !SUPABASE_URL.includes('placeholder'))
