"use client"

import { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { PasswordField } from '@/components/auth/PasswordField'
import { Button } from '@/components/ui/button'
import { Notice, fieldClass, labelClass } from '@/components/ui/kit'
import { resetPassword, signIn } from '@/lib/auth'
import { FRONTEND_ONLY } from '@/lib/config'

interface LoginFormProps {
  /** Where to go after signing in (e.g. the page that sent the user to /login) */
  next?: string
}

const safePath = (next?: string) => (next && next.startsWith('/') && !next.startsWith('//') ? next : null)

/**
 * Members sign in with the email and password they registered with (/register).
 * Leaders, the PCM executive and committee heads use the email and password issued to them.
 */
export function LoginForm({ next }: LoginFormProps) {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [resetting, setResetting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)
    setError('')
    setSuccess('')
    try {
      // Pasted logins often carry a stray space or line break at the ends
      await signIn(email.trim().toLowerCase(), password.trim())
      router.push(safePath(next) ?? '/member-dashboard')
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : ''
      setError(
        /invalid login/i.test(message)
          ? 'That email and password don’t match. Check them (passwords are case-sensitive) and try again.'
          : /fetch|network|load failed/i.test(message)
            ? 'We couldn’t reach the sign-in service. Check your internet connection — some Wi-Fi networks block it; try mobile data.'
            : /email not confirmed/i.test(message)
              ? 'Your email isn’t confirmed yet. Open the link we sent you, then sign in.'
              : message || 'Could not sign in'
      )
    } finally {
      setLoading(false)
    }
  }

  const handleForgotPassword = async () => {
    setError('')
    setSuccess('')
    if (!email.trim()) {
      setError('Enter your email address above, then choose “Forgot password?” again.')
      return
    }
    setResetting(true)
    try {
      await resetPassword(email.trim())
      setSuccess(`If an account exists for ${email.trim()}, we’ve sent a link to reset your password.`)
    } catch {
      setError('We couldn’t send the reset email — please try again later.')
    } finally {
      setResetting(false)
    }
  }

  if (FRONTEND_ONLY) {
    return <Notice>Sign-in is turned off while the site runs without Supabase.</Notice>
  }

  return (
    <div className="space-y-6">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="email" className={labelClass}>Email</label>
          <input
            type="email"
            id="email"
            autoComplete="username"
            autoCapitalize="none"
            autoCorrect="off"
            spellCheck={false}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className={fieldClass}
          />
        </div>
        <PasswordField autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />

        {error && <Notice tone="error">{error}</Notice>}
        {success && <Notice tone="success">{success}</Notice>}

        <Button type="submit" size="lg" disabled={loading} className="w-full">
          {loading ? 'Signing in…' : 'Sign in'}
        </Button>
        <button
          type="button"
          onClick={handleForgotPassword}
          disabled={resetting}
          className="block w-full py-1 text-center text-sm font-semibold text-navy hover:text-navy-deep disabled:opacity-60"
        >
          {resetting ? 'Sending reset link…' : 'Forgot password?'}
        </button>
      </form>

      <p className="border-t border-border pt-6 text-center text-muted-foreground">
        New here?{' '}
        <Link href="/register" className="font-semibold text-navy underline underline-offset-4">Join PCM</Link>
      </p>
      <p className="text-center text-sm text-muted-foreground">Leaders and band heads: use the login you were given.</p>
    </div>
  )
}
