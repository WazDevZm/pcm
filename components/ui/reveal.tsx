'use client'

import { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/utils'

/**
 * Fades content up the first time it scrolls into view.
 * Content stays visible without JavaScript and for visitors who prefer reduced motion (see .reveal in globals.css).
 */
export function Reveal({ children, delay = 0, className }: { children: React.ReactNode; delay?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [state, setState] = useState<'idle' | 'waiting' | 'shown'>('idle')

  useEffect(() => {
    const el = ref.current
    // Already on screen at load: leave it alone so nothing flashes
    if (!el || el.getBoundingClientRect().top < window.innerHeight) return
    setState('waiting')
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setState('shown')
        io.disconnect()
      },
      // The tall top margin counts anything already scrolled past, e.g. after an anchor jump
      { rootMargin: '100000px 0px -8% 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  return (
    <div ref={ref} data-reveal={state} style={{ transitionDelay: `${delay}ms` }} className={cn('reveal', className)}>
      {children}
    </div>
  )
}
