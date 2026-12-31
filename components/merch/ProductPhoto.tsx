import Image from 'next/image'
import { ShoppingBag } from 'lucide-react'
import { cn } from '@/lib/utils'

/** A product's photo filling its (relative) parent, or a plain bag icon while it has none */
export function ProductPhoto({ src, alt = '', sizes, className, priority }: { src?: string; alt?: string; sizes: string; className?: string; priority?: boolean }) {
  if (!src) {
    return (
      <span className={cn('absolute inset-0 flex items-center justify-center bg-navy-soft text-navy/40', className)}>
        <ShoppingBag className="h-1/4 w-1/4" strokeWidth={1.25} />
      </span>
    )
  }
  return <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={cn('bg-navy-soft object-cover', className)} />
}
