import type { NextRequest } from 'next/server'
import { updateSession } from '@/utils/supabase/middleware'

export const middleware = (request: NextRequest) => updateSession(request)

export const config = {
  // Pages only: skip Next.js files, images and other static files
  matcher: ['/((?!_next/|api/|.*\\.[a-z0-9]+$).*)'],
}
