import Link from 'next/link'
import { ArrowRight, Mail, MapPin, ShieldCheck } from 'lucide-react'
import { BandTour } from '@/components/home/BandTour'
import { ContactForm } from '@/components/home/ContactForm'
import { FoldPanels } from '@/components/home/FoldPanels'
import { HomeFooter } from '@/components/home/HomeFooter'
import { JoinStory } from '@/components/home/JoinStory'
import { LiveUpdates } from '@/components/home/LiveUpdates'
import { Tiles } from '@/components/home/Tiles'
import { PageHero } from '@/components/layout/PageHero'
import { SiteNav } from '@/components/layout/SiteNav'
import { Reveal } from '@/components/ui/reveal'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { BRAND } from '@/lib/brand'
import { getStoreProducts } from '@/lib/data/merch'
import { createServerSupabase } from '@/lib/supabase-server'

/** Re-read the store at most once a minute */
export const revalidate = 60

const facts = [
  ['Free for every student', 'Worship, Bible study and fellowship'],
  [`${DEFAULT_BANDS.length} bands and committees`, 'One for whatever you’re good at'],
  ['Sabbath at 10:00 AM', 'Every Saturday, on campus'],
]

const faqs = [
  ['Who can come?', 'Any CBU student, whatever your background or programme. Worship, Bible study and fellowship are free.'],
  ['How do I join a band?', 'Come to any weekly gathering, or open a band’s page and choose “Join this band”.'],
  ['Is counseling confidential?', 'Yes. Our pastoral team offers confidential spiritual guidance for academic, personal and faith concerns.'],
  ['How do I get baptised?', 'Talk to a leader after worship or send us a message. We’ll walk with you through Bible study and preparation.'],
]

const wrap = 'mx-auto max-w-7xl px-5 sm:px-6'
const title = 'text-balance text-4xl leading-[1.08] lg:text-6xl'

export default async function HomePage() {
  const products = await getStoreProducts(createServerSupabase())

  return (
    <div className="min-h-screen bg-white text-ink">
      <SiteNav />
      <PageHero
        tall
        image="/Slider/KCM_0549.jpg"
        position="50% 35%"
        title="Uni life is better together"
        subtitle="Real friends, real faith and a place to be yourself. We’re the SDA Public Campus Ministries at the Copperbelt University."
      >
        <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-4">
          <Link href="/register" className="group inline-flex items-center gap-4 rounded-full bg-gold py-2 pl-6 pr-2 font-semibold text-ink transition-colors hover:bg-[#e4b457]">
            Join the family
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-white transition-transform group-hover:translate-x-0.5"><ArrowRight className="h-5 w-5" /></span>
          </Link>
          <Link href="#week" className="inline-flex min-h-11 items-center font-semibold text-navy underline-offset-4 hover:underline">See what’s on</Link>
        </div>
      </PageHero>

      <main>
        <dl className="border-b border-navy-soft">
          <div className="mx-auto grid max-w-7xl divide-navy-soft px-5 sm:grid-cols-3 sm:divide-x sm:px-6">
            {facts.map(([a, b]) => (
              <div key={a} className="py-5 sm:px-4 sm:py-10 sm:text-center">
                <dt className="text-lg font-bold tracking-tight text-navy-deep lg:text-2xl">{a}</dt>
                <dd className="mt-1 text-muted-foreground">{b}</dd>
              </div>
            ))}
          </div>
        </dl>

        <section id="week" data-nav="What’s here" className={`${wrap} pb-20 pt-28 lg:pb-28`}>
          <Reveal className="mb-12 max-w-3xl">
            <h2 className={`${title} text-navy-deep`}>Everything campus life was missing</h2>
            <p className="mt-4 max-w-xl text-lg text-muted-foreground">Go ahead, tap around. These tiles really work.</p>
          </Reveal>
          <Tiles products={products} />
        </section>

        <JoinStory />

        <section id="bands" data-nav="Bands" className="overflow-hidden bg-navy-soft pb-20 pt-28 lg:pb-28">
          <BandTour />
        </section>

        <section data-nav="Who it’s for" className={`${wrap} pb-20 pt-28 lg:pb-28`}>
          <Reveal className="mb-12"><h2 className={`${title} text-navy-deep`}>Come as you are</h2></Reveal>
          <Reveal><FoldPanels /></Reveal>
        </section>

        <LiveUpdates />

        <section id="questions" data-nav="Questions" className="bg-navy-soft">
          <div className={`${wrap} grid gap-10 pb-20 pt-28 lg:grid-cols-[1fr_2fr] lg:pb-28`}>
            <Reveal>
              <h2 className="text-balance text-3xl leading-[1.08] text-navy-deep lg:text-5xl">Good questions</h2>
              <p className="mt-4 flex items-start gap-3 text-sm leading-relaxed text-muted-foreground">
                <ShieldCheck className="h-5 w-5 shrink-0 text-navy" /> Prayer and counseling requests are only seen by the people who care for them.
              </p>
            </Reveal>
            <Reveal delay={100} className="space-y-3">
              {faqs.map(([q, a]) => (
                <details key={q} name="faq" className="faq group rounded-3xl bg-white px-6 py-5 transition-colors duration-300 open:bg-navy lg:px-8">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-lg font-semibold text-navy-deep group-open:text-white [&::-webkit-details-marker]:hidden">
                    {q}
                    <span aria-hidden className="text-2xl leading-none text-gold transition-transform duration-300 group-open:rotate-45">+</span>
                  </summary>
                  <p className="mt-3 max-w-2xl leading-relaxed text-white/85">{a}</p>
                </details>
              ))}
            </Reveal>
          </div>
        </section>

        <section id="contact" data-nav="Say hi" className="bg-navy-deep text-white">
          <div className={`${wrap} grid items-start gap-12 pb-20 pt-28 lg:grid-cols-2`}>
            <Reveal>
              <h2 className={title}>Say hi</h2>
              <p className="mt-5 max-w-md text-lg leading-relaxed text-white/75">Questions, ideas, or just want to talk? Send us a message.</p>
              <ul className="mt-8 space-y-3">
                <li>
                  <a href={`mailto:${BRAND.email}`} className="inline-flex items-center gap-3 hover:text-gold">
                    <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy"><Mail className="h-4 w-4" /></span>
                    {BRAND.email}
                  </a>
                </li>
                <li className="flex items-center gap-3">
                  <span className="flex h-10 w-10 items-center justify-center rounded-full bg-navy"><MapPin className="h-4 w-4" /></span>
                  {BRAND.location}
                </li>
              </ul>
            </Reveal>
            <Reveal delay={100} className="rounded-[1.75rem] bg-white p-6 text-ink sm:p-8"><ContactForm /></Reveal>
          </div>
        </section>
      </main>

      <HomeFooter />
    </div>
  )
}
