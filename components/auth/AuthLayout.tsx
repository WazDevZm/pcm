import Link from 'next/link'
import Image from 'next/image'
import { ArrowLeft } from 'lucide-react'
import { PcmLogo } from '@/components/brand/PcmShield'
import { cn } from '@/lib/utils'

/** Sign-in and registration: photo card on wide screens, the form beside it */
export function AuthLayout({
  children,
  title,
  subtitle,
  wide,
}: {
  children: React.ReactNode
  title?: string
  subtitle?: string
  /** More room for the registration form */
  wide?: boolean
}) {
  return (
    <div className={cn('grid min-h-screen bg-canvas', wide ? 'lg:grid-cols-[2fr_3fr]' : 'lg:grid-cols-2')}>
      <aside className="hidden p-4 lg:block">
        <div className="sticky top-4">
          <div className="relative flex h-[calc(100vh-2rem)] flex-col justify-end overflow-hidden rounded-[2rem] bg-navy p-10 text-white">
          <Image src="/Slider/KCM_0549.jpg" alt="" fill priority sizes="50vw" className="object-cover" />
          <div className="absolute inset-0 bg-gradient-to-t from-navy-deep via-navy-deep/40 to-transparent" />
          <p className="relative max-w-md font-display text-4xl font-bold leading-[1.3] tracking-tight">
            Come as you are. Leave with <span className="hl-gold">family.</span>
          </p>
          </div>
        </div>
      </aside>

      <main className="flex flex-col px-5 py-6 sm:px-8">
        <div className="flex items-center justify-between gap-4">
          <Link href="/" aria-label="CBU SDA PCM home"><PcmLogo theme /></Link>
          <Link href="/" className="inline-flex items-center gap-1.5 py-2 text-sm font-semibold text-navy hover:text-navy-deep">
            <ArrowLeft className="h-4 w-4" /> Home
          </Link>
        </div>
        <div className={cn('mx-auto flex w-full flex-1 flex-col justify-center py-10', wide ? 'max-w-2xl' : 'max-w-sm')}>
          {title && <h1 className="rise-in text-4xl text-ink md:text-5xl">{title}</h1>}
          {subtitle && <p className="mt-3 text-muted-foreground md:text-lg">{subtitle}</p>}
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
