import Image from 'next/image'
import { BRAND } from '@/lib/brand'
import { cn } from '@/lib/utils'

/** The Copperbelt University SDA Public Campus Ministries shield (transparent PNG, 295×363) */
export function PcmShield({ className, priority }: { className?: string; priority?: boolean }) {
  return (
    <Image
      src="/pcm-shield.png"
      alt={BRAND.ministry}
      width={295}
      height={363}
      priority={priority}
      className={cn('h-10 w-auto shrink-0', className)}
    />
  )
}

/** The 2027 theme logo, "That I may know Him" (John 17:3). For next year's theme, replace the two files in public/. */
export function ThemeLogo({ tone = 'onLight', className }: { tone?: 'onDark' | 'onLight'; className?: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element -- small SVG, nothing to optimise
    <img
      src={tone === 'onDark' ? '/know-him-on-dark.svg' : '/know-him-on-light.svg'}
      alt="That I may know Him, John 17:3, 2027"
      width={4173}
      height={2010}
      className={cn('h-10 w-auto shrink-0', className)}
    />
  )
}

/** Site logo: the shield with the ministry name beside it. `theme` adds the year's theme logo. */
export function PcmLogo({
  tone = 'onLight',
  priority,
  theme,
  className,
}: {
  tone?: 'onDark' | 'onLight'
  priority?: boolean
  theme?: boolean
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <PcmShield className="h-11" priority={priority} />
      <span className={cn('whitespace-nowrap leading-tight', theme && 'max-[379px]:hidden')}>
        <span className={cn('block font-display text-lg font-bold leading-none tracking-tight', theme && 'max-sm:text-base max-sm:leading-none', tone === 'onDark' ? 'text-white' : 'text-navy')}>
          {BRAND.name}
        </span>
        <span className={cn('mt-1 block text-[11px] leading-none', theme && 'max-sm:hidden', tone === 'onDark' ? 'text-white/70' : 'text-muted-foreground')}>
          Public Campus Ministries
        </span>
      </span>
      {theme && (
        <>
          <span aria-hidden className={cn('h-8 w-px shrink-0', tone === 'onDark' ? 'bg-white/25' : 'bg-navy/20')} />
          <ThemeLogo tone={tone} className="h-9 sm:h-11" />
        </>
      )}
    </span>
  )
}
