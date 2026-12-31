import Image from 'next/image'
import { Download } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { cardClass } from '@/components/ui/kit'
import type { Poster } from '@/lib/posters'
import { cn } from '@/lib/utils'

export function PosterCard({ poster }: { poster: Poster }) {
  return (
    <figure className={cn(cardClass, 'flex flex-col overflow-hidden')}>
      <div className="relative aspect-[4/5]">
        <Image src={poster.image} alt={`${poster.title}. ${poster.caption}`} fill sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw" className="object-cover" />
      </div>
      <figcaption className="flex flex-1 flex-col p-6">
        <p className="text-xl font-bold tracking-tight text-ink">{poster.title}</p>
        <p className="mb-5 mt-1.5 text-muted-foreground">{poster.caption}</p>
        <Button asChild variant="outline" className="mt-auto self-start">
          <a href={poster.image} download={`cbu-pcm-${poster.slug}.jpg`}><Download /> Download</a>
        </Button>
      </figcaption>
    </figure>
  )
}
