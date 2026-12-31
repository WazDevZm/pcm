'use client'

import { useEffect, useState } from 'react'
import Image from 'next/image'
import Link from 'next/link'
import { ArrowRight, MapPin } from 'lucide-react'
import { formatDate, formatTime, getPosts, getUpcomingEvents } from '@/lib/data/content'
import { resolveImage } from '@/lib/site-images'
import type { Event, Post } from '@/lib/supabase'

function Heading({ title, href, label }: { title: string; href: string; label: string }) {
  return (
    <div className="mb-8 flex flex-wrap items-end justify-between gap-4">
      <h2 className="text-3xl md:text-5xl">{title}</h2>
      <Link href={href} className="group inline-flex items-center gap-1.5 text-sm font-semibold text-navy">
        {label} <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
      </Link>
    </div>
  )
}

/** Events and news from Supabase. Each block only appears once there is something published. */
export function LiveUpdates() {
  const [events, setEvents] = useState<Event[]>([])
  const [posts, setPosts] = useState<Post[]>([])

  useEffect(() => {
    let active = true
    getUpcomingEvents().then((rows) => active && setEvents(rows?.slice(0, 3) ?? []))
    getPosts().then((rows) => active && setPosts(rows?.slice(0, 3) ?? []))
    return () => {
      active = false
    }
  }, [])

  if (!events.length && !posts.length) return null

  return (
    <section className="py-20 md:py-28">
      <div className="mx-auto max-w-7xl space-y-20 px-5 sm:px-6">
        {events.length > 0 && (
          <div>
            <Heading title="Coming up" href="/events" label="All events" />
            <ul className="border-t border-navy/15">
              {events.map((e) => (
                <li key={e.id} className="border-b border-navy/15">
                  <Link href="/events" className="group grid gap-1 py-6 md:grid-cols-[14rem_1fr_auto] md:items-center md:gap-6">
                    <span className="font-semibold text-navy">
                      {new Date(e.date).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })}, {formatTime(e.date)}
                    </span>
                    <span className="font-display text-2xl font-bold tracking-tight transition-transform group-hover:translate-x-1.5">{e.title}</span>
                    <span className="flex items-center gap-1.5 text-sm text-muted-foreground">
                      <MapPin className="h-4 w-4" /> {e.location}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}

        {posts.length > 0 && (
          <div>
            <Heading title="Latest news" href="/news" label="All news" />
            <div className="grid gap-8 md:grid-cols-3">
              {posts.map((p, i) => {
                const src = resolveImage(p.image_url, i + 3)
                return (
                  <Link key={p.id} href="/news" className="group">
                    <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-navy-soft">
                      <Image
                        src={src}
                        alt=""
                        fill
                        sizes="(min-width: 768px) 33vw, 100vw"
                        unoptimized={!src.startsWith('/')}
                        className="object-cover transition-transform duration-700 group-hover:scale-105"
                      />
                    </div>
                    <p className="mt-4 text-sm text-muted-foreground">{formatDate(p.published_at || p.created_at)}</p>
                    <h3 className="mt-1 font-display text-xl font-bold leading-snug tracking-tight">{p.title}</h3>
                    <p className="mt-2 line-clamp-2 text-sm text-muted-foreground">{p.excerpt}</p>
                  </Link>
                )
              })}
            </div>
          </div>
        )}
      </div>
    </section>
  )
}
