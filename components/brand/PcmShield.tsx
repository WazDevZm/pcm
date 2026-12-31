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

/** Site logo: the shield with the ministry name beside it */
export function PcmLogo({
  tone = 'onLight',
  priority,
  className,
}: {
  tone?: 'onDark' | 'onLight'
  priority?: boolean
  className?: string
}) {
  return (
    <span className={cn('inline-flex items-center gap-2.5', className)}>
      <PcmShield className="h-11" priority={priority} />
      <span className="whitespace-nowrap leading-tight">
        <span className={cn('block font-display text-lg font-bold leading-none tracking-tight', tone === 'onDark' ? 'text-white' : 'text-navy')}>
          {BRAND.name}
        </span>
        <span className={cn('mt-1 block text-[11px] leading-none', tone === 'onDark' ? 'text-white/70' : 'text-muted-foreground')}>
          Public Campus Ministries
        </span>
      </span>
    </span>
  )
}
