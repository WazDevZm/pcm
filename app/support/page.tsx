import Link from 'next/link'
import { ArrowRight, Heart, Mail, Users } from 'lucide-react'
import { MinistryContent } from '@/components/layout/MinistryContent'
import { MinistryPageShell } from '@/components/layout/MinistryPageShell'
import { cardClass, cardHoverClass } from '@/components/ui/kit'
import { cn } from '@/lib/utils'

const MEANWHILE = [
  { title: 'Join a band', text: 'Find your place to serve.', href: '/bands', icon: Users },
  { title: 'Ask for prayer', text: 'We’d love to pray with you.', href: '/prayer-request', icon: Heart },
  { title: 'Say hi', text: 'Send our team a message.', href: '/#contact', icon: Mail },
]

/** Volunteering and giving are on hold; the full page is kept in SupportDetails.tsx */
export default function SupportPage() {
  return (
    <MinistryPageShell
      heroImage="/Features/KCM_0741.jpg"
      title="Serve, give & belong"
      subtitle="We’re getting volunteering and giving ready for you."
      heroExtra={<p className="mt-6 inline-flex rounded-full bg-gold px-6 py-3 text-lg font-bold text-ink">Coming soon</p>}
    >
      <MinistryContent>
        <section id="support-content">
          <h2 className="mb-8 text-balance text-3xl leading-[1.08] text-navy-deep md:text-5xl">What you can do today</h2>
          <div className="grid gap-4 md:grid-cols-3">
            {MEANWHILE.map(({ title, text, href, icon: Icon }) => (
              <Link key={href} href={href} className={cn(cardClass, cardHoverClass, 'group flex flex-col p-6')}>
                <Icon className="h-7 w-7 text-navy" strokeWidth={1.75} />
                <span className="mt-8 flex items-center justify-between gap-3 text-xl font-bold tracking-tight text-navy-deep">
                  {title}
                  <ArrowRight className="h-5 w-5 text-navy transition-transform group-hover:translate-x-1" />
                </span>
                <span className="mt-1 text-muted-foreground">{text}</span>
              </Link>
            ))}
          </div>
        </section>
      </MinistryContent>
    </MinistryPageShell>
  )
}
