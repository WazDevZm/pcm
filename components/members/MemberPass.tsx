import Link from 'next/link'
import { ArrowRight } from 'lucide-react'
import { PcmShield } from '@/components/brand/PcmShield'
import { ProfilePhoto } from '@/components/members/ProfilePhoto'
import { Button } from '@/components/ui/button'
import type { MemberDetails } from '@/lib/data/members'

type Person = { id: string; name: string; avatar_url?: string | null; created_at?: string }

/** The member's PCM pass, laid out like a student ID card. `membership`: undefined = unknown, null = not registered yet */
export function MemberPass({ person, membership, onPhotoChange }: { person: Person; membership: MemberDetails | null | undefined; onPhotoChange: () => Promise<void> }) {
  const facts = membership
    ? [
        ['Student number', membership.student_number],
        ['Year', String(membership.year_of_study)],
        ...(person.created_at ? [['Member since', String(new Date(person.created_at).getFullYear())]] : []),
      ]
    : []

  return (
    <section aria-label="My PCM pass" className="rise-in relative overflow-hidden rounded-[2rem] bg-navy text-white shadow-[0_30px_60px_-30px_rgba(10,31,77,0.6)]">
      <PcmShield className="pointer-events-none absolute -right-8 -top-8 h-72 opacity-10" />
      <div className="relative flex items-start gap-4 p-5 sm:gap-8 sm:p-9">
        <ProfilePhoto userId={person.id} name={person.name} path={person.avatar_url} onChange={onPhotoChange} />
        <div className="min-w-0 flex-1 sm:pt-2">
          <h1 className="text-balance break-words text-[clamp(1.35rem,6.6vw,1.875rem)] leading-[1.08] sm:text-5xl">{person.name}</h1>
          {membership && (
            <p className="mt-3 leading-snug text-white/80 sm:text-lg">
              {membership.programme}
              <span className="block text-sm text-white/65">{membership.school}</span>
            </p>
          )}
          {membership === null && (
            <>
              <p className="mt-3 text-white/80">Add your school and programme to finish your pass. It takes about two minutes.</p>
              <Button asChild variant="gold" size="lg" className="mt-5">
                <Link href="/register">Finish joining <ArrowRight /></Link>
              </Button>
            </>
          )}
        </div>
      </div>
      {facts.length > 0 && (
        <dl className="relative flex flex-wrap gap-x-8 gap-y-3 bg-gold px-6 py-4 text-ink sm:gap-x-12 sm:px-9">
          {facts.map(([k, v]) => (
            <div key={k}>
              <dt className="text-xs font-medium text-ink/75">{k}</dt>
              <dd className="text-lg font-bold tracking-tight">{v}</dd>
            </div>
          ))}
        </dl>
      )}
    </section>
  )
}
