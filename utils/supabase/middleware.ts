import { createServerClient } from '@supabase/ssr'
import { NextResponse, type NextRequest } from 'next/server'
import { SUPABASE_KEY, SUPABASE_URL, isSupabaseReady } from './env'

/** Refreshes an expiring session and passes the new cookies to the page and the browser */
export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  // Visitors who are not signed in have nothing to refresh
  if (!isSupabaseReady || !request.cookies.getAll().some((c) => c.name.startsWith('sb-'))) return response

  const supabase = createServerClient(SUPABASE_URL, SUPABASE_KEY, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })
  try {
    // Reading the session is what refreshes it. Access is enforced by the database rules, not here.
    await supabase.auth.getSession()
  } catch {
    // Supabase unreachable: still show the page
  }
  return response
}
