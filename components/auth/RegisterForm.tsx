'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowRight, MailCheck } from 'lucide-react'
import { toast } from 'sonner'
import { useAuth } from '@/components/auth/AuthProvider'
import { NewPasswordFields } from '@/components/auth/NewPasswordFields'
import { PasswordField } from '@/components/auth/PasswordField'
import { Button } from '@/components/ui/button'
import { Notice, fieldClass, labelClass } from '@/components/ui/kit'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import {
  CBU_PROGRAMMES,
  CBU_SCHOOLS,
  CHURCH_STATUS_LABEL,
  GENDER_LABEL,
  RESIDENCE_LABEL,
  YEARS_OF_STUDY,
  type ChurchStatus,
  type Gender,
  type ResidenceType,
} from '@/lib/cbu'
import { getMyMembership, registerMember, saveMyMembership, type MemberDetails } from '@/lib/data/members'
import { cn } from '@/lib/utils'

function Field({ name, label, optional, children, className }: { name: string; label: string; optional?: boolean; children: React.ReactNode; className?: string }) {
  return (
    <div className={className}>
      <label htmlFor={name} className={labelClass}>
        {label}
        {optional && <span className="font-normal text-muted-foreground"> (optional)</span>}
      </label>
      {children}
    </div>
  )
}

function Select({ name, placeholder, options, ...props }: { name: string; placeholder: string; options: readonly (readonly [string, string])[] } & React.ComponentProps<'select'>) {
  return (
    <select id={name} name={name} className={cn(fieldClass, "select-field")} {...props}>
      <option value="">{placeholder}</option>
      {options.map(([value, label]) => (
        <option key={value} value={value}>{label}</option>
      ))}
    </select>
  )
}

/** Dropdown value for a programme CBU's lists don't have; the student types it instead */
const NOT_LISTED = 'not-listed'
const programmesIn = (school: string): readonly string[] => CBU_PROGRAMMES[school as keyof typeof CBU_PROGRAMMES] ?? []

function Group({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset className="border-t border-border pt-6">
      <legend className="float-left mb-5 w-full font-display text-xl font-bold tracking-tight text-navy">{title}</legend>
      <div className="clear-both grid gap-4 sm:grid-cols-2">{children}</div>
    </fieldset>
  )
}

/**
 * Member registration with Supabase Auth (email and password).
 * Visitors create an account; signed-in members fill in or update their own details;
 * with `forSomeoneElse`, a leader registers another student and stays signed in.
 */
export function RegisterForm({ forSomeoneElse = false }: { forSomeoneElse?: boolean }) {
  const router = useRouter()
  const { user, profile: myProfile, loading, refreshProfile } = useAuth()
  const profile = forSomeoneElse ? null : myProfile
  const [existing, setExisting] = useState<MemberDetails | null | undefined>(undefined)
  const [school, setSchool] = useState('')
  const [programme, setProgramme] = useState('')
  const [residence, setResidence] = useState<ResidenceType | ''>('')
  const [error, setError] = useState('')
  const [saving, setSaving] = useState(false)
  const [sentTo, setSentTo] = useState('')
  const userId = forSomeoneElse ? undefined : user?.id

  useEffect(() => {
    if (loading) return
    if (!userId) return setExisting(null)
    let active = true
    getMyMembership(userId)
      .then((m) => {
        if (!active) return
        setSchool(m?.school ?? '')
        setProgramme(!m ? '' : programmesIn(m.school).includes(m.programme) ? m.programme : NOT_LISTED)
        setResidence(m?.residence_type ?? '')
        setExisting(m)
      })
      .catch((err) => {
        if (!active) return
        setExisting(null)
        setError(err instanceof Error ? err.message : 'Could not load your details')
      })
    return () => {
      active = false
    }
  }, [userId, loading])

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    const text = (key: string) => String(form.get(key) ?? '').trim()
    const account = { name: text('name'), phone: text('phone') }
    const details: MemberDetails = {
      student_number: text('student_number'),
      gender: text('gender') as Gender,
      school: text('school'),
      programme: text('programme_other') || text('programme'),
      year_of_study: Number(text('year_of_study')),
      residence_type: text('residence_type') as ResidenceType,
      residence_name: text('residence_name') || null,
      room_number: text('room_number') || null,
      church_status: (text('church_status') || null) as ChurchStatus | null,
      home_church: text('home_church') || null,
      band_interests: form.getAll('band_interests').map(String),
    }
    setSaving(true)
    setError('')
    try {
      if (userId) {
        await saveMyMembership(userId, account, details)
        await refreshProfile()
        toast.success(existing ? 'Your details are updated' : 'You’re in! Welcome to PCM')
        router.push('/member-dashboard')
        return
      }
      const email = text('email').toLowerCase()
      const { signedIn } = await registerMember(email, String(form.get('password')).trim(), account, details, { keepSession: forSomeoneElse })
      if (forSomeoneElse) {
        toast.success(signedIn ? `${account.name} is registered` : `${account.name} is registered. They need to confirm their email.`)
        router.push('/admin/members')
        return
      }
      if (signedIn) {
        toast.success('You’re in! Welcome to PCM')
        router.push('/member-dashboard')
      } else {
        setSentTo(email)
        window.scrollTo({ top: 0 })
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not register you. Please try again.')
    } finally {
      setSaving(false)
    }
  }

  if (sentTo) {
    return (
      <div role="status" className="fold-down py-10 text-center">
        <MailCheck className="mx-auto h-14 w-14 text-navy" strokeWidth={1.5} />
        <p className="mt-5 font-display text-2xl font-bold">One last step: check your email</p>
        <p className="mx-auto mt-3 max-w-md leading-relaxed text-muted-foreground">
          We sent a link to <strong className="text-ink">{sentTo}</strong>. Open it to confirm your account and you’re in.
        </p>
      </div>
    )
  }

  if (loading || existing === undefined) {
    return <p className="py-16 text-center text-muted-foreground">Loading…</p>
  }

  const programmes = programmesIn(school)
  const typeProgramme = Boolean(school) && (programme === NOT_LISTED || programmes.length === 0)

  return (
    <div className="space-y-6">
      <form onSubmit={submit} className="space-y-8">
        <Group title="About you">
          <Field name="name" label="Full name" className="sm:col-span-2">
            <input id="name" name="name" required maxLength={120} autoComplete="name" defaultValue={profile?.name ?? ''} className={fieldClass} />
          </Field>
          <Field name="phone" label="Phone or WhatsApp">
            <input id="phone" name="phone" type="tel" required maxLength={20} pattern="[0-9+ \-]{9,20}" title="Enter a phone number, for example 0977 123 456" autoComplete="tel" placeholder="0977 123 456" defaultValue={profile?.phone ?? ''} className={fieldClass} />
          </Field>
          <Field name="gender" label="Gender">
            <Select name="gender" required placeholder="Choose" options={Object.entries(GENDER_LABEL)} defaultValue={existing?.gender ?? ''} />
          </Field>
          {!userId && (
            <>
              <Field name="email" label="Email" className={forSomeoneElse ? undefined : 'sm:col-span-2'}>
                <input id="email" name="email" type="email" required autoComplete="email" autoCapitalize="none" className={fieldClass} />
              </Field>
              {forSomeoneElse ? (
                <PasswordField
                  label="Temporary password"
                  autoComplete="new-password"
                  minLength={8}
                  hint="At least 8 characters. Give it to the member; they can reset it."
                />
              ) : (
                <NewPasswordFields label="Create a password" confirmLabel="Confirm password" className="sm:col-span-2" />
              )}
            </>
          )}
        </Group>

        <Group title="Your studies at CBU">
          <Field name="school" label="School" className="sm:col-span-2">
            <Select name="school" required placeholder="Choose your school" options={CBU_SCHOOLS.map((s) => [s, s] as const)} value={school} onChange={(e) => { setSchool(e.target.value); setProgramme('') }} />
          </Field>
          {(!school || programmes.length > 0) && (
            <Field name="programme" label="Programme" className="sm:col-span-2">
              <Select
                name="programme"
                required
                disabled={!school}
                placeholder={school ? 'Choose your programme' : 'Choose your school first'}
                options={[...programmes.map((p) => [p, p] as const), [NOT_LISTED, 'My programme isn’t listed']]}
                value={programme}
                onChange={(e) => setProgramme(e.target.value)}
              />
            </Field>
          )}
          {typeProgramme && (
            <Field name="programme_other" label={programmes.length > 0 ? 'Type your programme' : 'Programme'} className="sm:col-span-2">
              <input
                id="programme_other"
                name="programme_other"
                required
                maxLength={160}
                autoComplete="off"
                placeholder="What are you studying?"
                pattern=".*\S.*"
                title="Type the name of your programme"
                defaultValue={existing?.school === school ? existing.programme : ''}
                className={fieldClass}
              />
            </Field>
          )}
          <Field name="student_number" label="Student number">
            <input id="student_number" name="student_number" required minLength={4} maxLength={30} autoComplete="off" defaultValue={existing?.student_number ?? ''} className={fieldClass} />
          </Field>
          <Field name="year_of_study" label="Year of study">
            <Select name="year_of_study" required placeholder="Choose" options={YEARS_OF_STUDY.map((y) => [String(y), `Year ${y}`] as const)} defaultValue={existing?.year_of_study ?? ''} />
          </Field>
        </Group>

        <Group title="Where you stay">
          <Field name="residence_type" label="I stay in" className="sm:col-span-2">
            <Select name="residence_type" required placeholder="Choose" options={Object.entries(RESIDENCE_LABEL)} value={residence} onChange={(e) => setResidence(e.target.value as ResidenceType | '')} />
          </Field>
          {residence && (
            <Field
              name="residence_name"
              label={residence === 'campus' ? 'Hostel name' : residence === 'boarding_house' ? 'Boarding house name' : 'Area'}
              optional={residence === 'home'}
              className={residence === 'home' ? 'sm:col-span-2' : undefined}
            >
              <input id="residence_name" name="residence_name" required={residence !== 'home'} maxLength={120} defaultValue={existing?.residence_name ?? ''} className={fieldClass} />
            </Field>
          )}
          {residence && residence !== 'home' && (
            <Field name="room_number" label="Room number" optional={residence === 'boarding_house'}>
              <input id="room_number" name="room_number" required={residence === 'campus'} maxLength={30} defaultValue={existing?.room_number ?? ''} className={fieldClass} />
            </Field>
          )}
        </Group>

        <Group title="You and PCM">
          <Field name="church_status" label="Church" optional>
            <Select name="church_status" placeholder="Prefer not to say" options={Object.entries(CHURCH_STATUS_LABEL)} defaultValue={existing?.church_status ?? ''} />
          </Field>
          <Field name="home_church" label="Home church" optional>
            <input id="home_church" name="home_church" maxLength={120} defaultValue={existing?.home_church ?? ''} className={fieldClass} />
          </Field>
          <div role="group" aria-labelledby="bands-label" className="sm:col-span-2">
            <p id="bands-label" className={labelClass}>
              Bands you’d like to try <span className="font-normal text-muted-foreground">(optional)</span>
            </p>
            <div className="flex flex-wrap gap-2">
              {DEFAULT_BANDS.map((b) => (
                <label
                  key={b.slug}
                  className={cn(
                    'cursor-pointer rounded-full border border-border bg-white px-4 py-2.5 text-sm font-semibold transition-colors hover:border-navy/40',
                    'has-[:checked]:border-navy has-[:checked]:bg-navy has-[:checked]:text-white has-[:focus-visible]:ring-[3px] has-[:focus-visible]:ring-navy/30'
                  )}
                >
                  <input type="checkbox" name="band_interests" value={b.slug} defaultChecked={existing?.band_interests.includes(b.slug!)} className="sr-only" />
                  {b.name}
                </label>
              ))}
            </div>
          </div>
        </Group>

        <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-navy-soft p-4 text-sm leading-relaxed">
          <input type="checkbox" required defaultChecked={Boolean(existing)} className="mt-1 h-4 w-4 shrink-0 accent-navy" />
          <span>
            {forSomeoneElse
              ? 'This student agreed to PCM leaders keeping these details in the member directory.'
              : 'I agree that PCM leaders can keep these details in the member directory. Other members can’t see them.'}
          </span>
        </label>

        {error && <Notice tone="error">{error}</Notice>}

        <Button type="submit" size="lg" variant="gold" disabled={saving} className="w-full">
          {saving ? 'Saving…' : forSomeoneElse ? 'Register member' : existing ? 'Save my details' : 'Join PCM'} {!saving && <ArrowRight />}
        </Button>
      </form>

      {!userId && !forSomeoneElse && (
        <p className="text-center text-sm text-muted-foreground">
          Already a member?{' '}
          <Link href="/login" className="font-semibold text-navy underline underline-offset-4">Sign in</Link>
        </p>
      )}
    </div>
  )
}
