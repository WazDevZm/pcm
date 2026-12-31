import { createBrowserClient } from '@supabase/ssr'
import { SUPABASE_KEY, SUPABASE_URL } from './env'

/** Browser client. The session (a Supabase JWT) is kept in cookies so the server can read it too. */
export const createClient = () => createBrowserClient(SUPABASE_URL, SUPABASE_KEY)
