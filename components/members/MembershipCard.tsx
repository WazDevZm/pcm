import Link from 'next/link'
import { ArrowRight, Pencil } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { RESIDENCE_LABEL } from '@/lib/cbu'
import type { MemberDetails } from '@/lib/data/members'

/** Member dashboard: prompt to finish registering, or the details PCM holds */
export function MembershipCard({ membership }: { membership: MemberDetails | null }) {
  if (!membership) {
    return (
      <div className="flex flex-col gap-5 rounded-2xl bg-gold p-6 text-ink sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-2xl">Finish joining PCM</h2>
          <p className="mt-1">Add your school, programme and where you stay. It takes about two minutes.</p>
        </div>
        <Button asChild size="lg" className="shrink-0">
          <Link href="/register">Add my details <ArrowRight /></Link>
        </Button>
      </div>
    )
  }
  const rows = [
    ['School', membership.school],
    ['Programme', membership.programme],
    ['Year', `Year ${membership.year_of_study}`],
    ['Student number', membership.student_number],
    ['Where I stay', [membership.residence_name || RESIDENCE_LABEL[membership.residence_type], membership.room_number && `Room ${membership.room_number}`].filter(Boolean).join(', ')],
  ]
  return (
    <div className="rounded-2xl bg-white p-6 ring-1 ring-border">
      <div className="mb-4 flex items-center justify-between gap-4">
        <h2 className="text-xl">My membership</h2>
        <Button asChild variant="outline" size="sm">
          <Link href="/register"><Pencil /> Update</Link>
        </Button>
      </div>
      <dl className="grid gap-4 text-sm sm:grid-cols-2 lg:grid-cols-3">
        {rows.map(([k, v]) => (
          <div key={k}>
            <dt className="text-muted-foreground">{k}</dt>
            <dd className="mt-1 font-semibold">{v}</dd>
          </div>
        ))}
      </dl>
    </div>
  )
}
