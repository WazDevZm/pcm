import { MinistryContent } from '@/components/layout/MinistryContent'
import { MinistryPageShell } from '@/components/layout/MinistryPageShell'
import { PosterCard } from '@/components/posters/PosterCard'
import { POSTERS } from '@/lib/posters'

export const metadata = { title: 'Posters | CBU SDA PCM' }

export default function PostersPage() {
  return (
    <MinistryPageShell title="Posters" subtitle="Download one and share it with a friend." heroImage="/Slider/KCM_0681.jpg">
      <MinistryContent>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {POSTERS.map((poster) => <PosterCard key={poster.slug} poster={poster} />)}
        </div>
      </MinistryContent>
    </MinistryPageShell>
  )
}
