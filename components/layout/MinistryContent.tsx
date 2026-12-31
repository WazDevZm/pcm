import { HomeFooter } from '@/components/home/HomeFooter'

/** Page content at the site's standard width and spacing, followed by the footer */
export function MinistryContent({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="mx-auto max-w-7xl space-y-20 px-5 py-14 sm:px-6 md:space-y-28 md:py-20">{children}</div>
      <HomeFooter />
    </>
  )
}
