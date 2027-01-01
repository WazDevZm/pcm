import Image from 'next/image'
import { cn } from '@/lib/utils'

/**
 * Header shared by the landing page and every inner page: a photo that fades into pale blue behind the title.
 * `tall` fills the screen (landing page). On phones the photo sits under the words so faces stay clear.
 */
export function PageHero({
  title,
  subtitle,
  image,
  position = '50% 30%',
  tall,
  children,
}: {
  title: React.ReactNode
  subtitle?: React.ReactNode
  image: string
  position?: string
  tall?: boolean
  /** Buttons or details under the text */
  children?: React.ReactNode
}) {
  return (
    <header className={cn('relative isolate flex flex-col overflow-hidden bg-navy-soft', tall ? 'min-h-[max(100svh,42rem)]' : 'lg:min-h-[30rem]')}>
      <div className={cn('relative z-10 mx-auto w-full max-w-7xl px-5 pt-28 sm:px-6 lg:my-auto lg:pt-32', tall ? 'pb-8 lg:pb-16' : 'pb-8 lg:pb-14')}>
        <div className={cn('enter-x', tall ? 'max-w-2xl lg:max-w-[32rem]' : 'max-w-xl')}>
          <h1
            className={cn(
              'text-balance leading-[1.05] text-navy-deep',
              tall ? 'text-[2.75rem] sm:text-6xl lg:text-7xl xl:text-8xl' : 'text-4xl sm:text-5xl lg:text-6xl'
            )}
          >
            {title}
          </h1>
          {subtitle && <p className={cn('mt-5 max-w-md text-pretty leading-relaxed text-ink/75', tall ? 'text-lg' : 'md:text-lg')}>{subtitle}</p>}
          {children}
        </div>
      </div>

      <div className={cn('relative -z-10 lg:absolute lg:inset-y-0 lg:right-0 lg:w-[64%]', tall ? 'min-h-[20rem] flex-1' : 'h-60 sm:h-72 lg:h-auto')}>
        {/* The photo is clipped just inside the fade, so its edge never shows as a line */}
        <div className="absolute inset-0 overflow-hidden lg:left-0.5">
          <Image src={image} alt="" fill priority sizes="(min-width: 1024px) 64vw, 100vw" style={{ objectPosition: position }} className="settle object-cover" />
        </div>
        <div className="absolute inset-0 bg-gradient-to-b from-navy-soft to-transparent to-30% lg:-left-0.5 lg:bg-gradient-to-r lg:from-2% lg:via-navy-soft/55 lg:via-20% lg:to-45%" />
      </div>
    </header>
  )
}
