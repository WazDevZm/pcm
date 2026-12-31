'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { AuthLayout } from '@/components/auth/AuthLayout'
import { NewPasswordFields } from '@/components/auth/NewPasswordFields'
import { Notice } from '@/components/ui/kit'
import { updatePassword } from '@/lib/auth'
import { supabase } from '@/lib/supabase'

export default function ResetPasswordPage() {
  const router = useRouter()
  // 'checking' until supabase-js has read the recovery token from the URL
  const [session, setSession] = useState<'checking' | 'ready' | 'missing'>('checking')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!supabase) {
      setSession('missing')
      return
    }
    let active = true
    const { data: sub } = supabase.auth.onAuthStateChange((event, s) => {
      if (!active) return
      if (s && (event === 'PASSWORD_RECOVERY' || event === 'SIGNED_IN' || event === 'INITIAL_SESSION')) {
        setSession('ready')
      }
    })
    supabase.auth.getSession().then(({ data }) => {
      if (!active) return
      setSession((prev) => (data.session ? 'ready' : prev === 'ready' ? prev : 'missing'))
    })
    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const password = String(new FormData(e.currentTarget).get('password'))
    setError('')
    setSaving(true)
    try {
      await updatePassword(password)
      setDone(true)
      setTimeout(() => router.push('/member-dashboard'), 2000)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      setError(message || "We couldn't update your password — please try again later.")
    } finally {
      setSaving(false)
    }
  }

  return (
    <AuthLayout subtitle="Choose a new password for your account.">
      {session === 'checking' && <p className="text-center text-muted-foreground text-sm">Verifying your reset link…</p>}

      {session === 'missing' && (
        <div className="space-y-4 text-center">
          <Notice tone="error">
            This reset link is invalid or has expired. Request a new one from the sign-in page using &ldquo;Forgot password?&rdquo;.
          </Notice>
          <Button asChild size="lg" className="w-full">
            <Link href="/login">Back to sign in</Link>
          </Button>
        </div>
      )}

      {session === 'ready' && done && <Notice tone="success">Your password has been updated. Taking you to your dashboard…</Notice>}

      {session === 'ready' && !done && (
        <form onSubmit={handleSubmit} className="space-y-4">
          <NewPasswordFields label="New password" confirmLabel="Confirm new password" />

          {error && <Notice tone="error">{error}</Notice>}

          <Button type="submit" size="lg" disabled={saving} className="w-full">
            {saving ? 'Saving…' : 'Update password'}
          </Button>
        </form>
      )}
    </AuthLayout>
  )
}
