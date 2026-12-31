import { SiteNav } from '@/components/layout/SiteNav'
import { PageHero } from '@/components/layout/PageHero'

type MinistryPageShellProps = {
  children: React.ReactNode
  heroImage?: string
  title: string
  subtitle?: string
  /** Extra content under the title (buttons, details) */
  heroExtra?: React.ReactNode
}

/** Frame for every inner page: floating menu, photo header, then the content */
export function MinistryPageShell({ children, heroImage = '/Slider/KCM_0822.jpg', title, subtitle, heroExtra }: MinistryPageShellProps) {
  return (
    <div className="min-h-screen bg-canvas text-ink">
      <SiteNav />
      <PageHero title={title} subtitle={subtitle} image={heroImage}>{heroExtra}</PageHero>
      <main>{children}</main>
    </div>
  )
}
