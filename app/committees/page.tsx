import { bandIcon } from "@/lib/band-icons"
import Link from "next/link"
import { Users, BookOpen, Heart, Megaphone, Activity, Music, Globe, Mic } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MinistryPageShell } from "@/components/layout/MinistryPageShell"
import { MinistryContent } from "@/components/layout/MinistryContent"
import { getBands } from "@/lib/bands"
import { getCommittees } from "@/lib/data/content"
import { createServerSupabase } from "@/lib/supabase-server"
import type { Committee } from "@/lib/supabase"

type CommitteeCard = {
  name: string
  icon: typeof Users
  description: string
  focus: string
  activities: string[]
  leader: string
  meetingTime: string
}

const FALLBACK: CommitteeCard[] = [
  {
    name: "Worship Committee",
    icon: Music,
    description:
      "Leading praise and worship services, organizing music ministry, and coordinating special musical events.",
    focus: "Music Ministry & Worship",
    activities: ["Weekly worship services", "Special music events", "Choir coordination"],
    leader: "Music Director",
    meetingTime: "Sundays 2:00 PM",
  },
  {
    name: "Bible Study Committee",
    icon: BookOpen,
    description:
      "Organizing Bible study groups, developing curriculum, and facilitating small group discussions.",
    focus: "Biblical Education & Growth",
    activities: ["Weekly Bible studies", "Curriculum development", "Small group facilitation"],
    leader: "Bible Study Coordinator",
    meetingTime: "Wednesdays 7:00 PM",
  },
  {
    name: "Evangelism Committee",
    icon: Globe,
    description:
      "Campus outreach, community service projects, and sharing the gospel with fellow students.",
    focus: "Outreach & Mission",
    activities: ["Campus evangelism", "Community service", "Mission trips"],
    leader: "Evangelism Director",
    meetingTime: "Fridays 6:00 PM",
  },
  {
    name: "Fellowship Committee",
    icon: Users,
    description:
      "Building community through social events, welcoming new members, and fostering relationships.",
    focus: "Community & Relationships",
    activities: ["Social events", "New member orientation", "Game nights"],
    leader: "Fellowship Coordinator",
    meetingTime: "Saturdays 4:00 PM",
  },
  {
    name: "Prayer Ministry",
    icon: Heart,
    description:
      "Coordinating prayer groups, maintaining prayer chains, and providing spiritual support.",
    focus: "Prayer & Spiritual Support",
    activities: ["Prayer meetings", "Prayer chains", "Intercessory prayer"],
    leader: "Prayer Coordinator",
    meetingTime: "Daily 6:00 AM",
  },
  {
    name: "Media Committee",
    icon: Mic,
    description:
      "Managing digital content, live streaming services, and maintaining online presence.",
    focus: "Digital Ministry & Communication",
    activities: ["Live streaming", "Social media management", "Website updates"],
    leader: "Media Director",
    meetingTime: "Thursdays 5:00 PM",
  },
]

const keywordIcons: [RegExp, typeof Users][] = [
  [/music|worship|choir|praise/i, Music],
  [/bible|study/i, BookOpen],
  [/evangel|outreach|mission/i, Globe],
  [/prayer|welfare/i, Heart],
  [/media|tech|sound/i, Mic],
  [/publicity|communication/i, Megaphone],
  [/health/i, Activity],
]

function toCard(c: Committee): CommitteeCard {
  const icon = keywordIcons.find(([re]) => re.test(c.name))?.[1] ?? Users
  return {
    name: c.name,
    icon,
    description: c.description,
    focus: c.focus_area,
    activities: c.activities ?? [],
    leader: c.leader_name ?? "",
    meetingTime: [c.meeting_time, c.meeting_location].filter(Boolean).join(" · "),
  }
}

export const metadata = {
  title: "Committees & Bands | CBU SDA PCM",
  description: "Explore ministry committees and bands at CBU SDA PCM.",
}

export const revalidate = 60

export default async function CommitteesPage() {
  const bands = await getBands()
  const live = await getCommittees(createServerSupabase())
  const legacyCommittees = live ? live.map(toCard) : FALLBACK

  return (
    <MinistryPageShell
      heroImage="/Slider/KCM_0669.jpg"
      title="Committees"
      subtitle="Join one of our ministry teams and use your gifts to serve God and build His kingdom on campus."
    >
      <MinistryContent>
        <section id="committees-content">
          <h2 className="text-3xl leading-[1.08] text-balance text-navy-deep md:text-5xl mb-10">Ministry Bands</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-16">
            {bands.map((band) => {
              const Icon = bandIcon(band.slug)
              return (
                <Link
                  key={band.id}
                  href={`/bands/${band.slug}`}
                  className="rounded-[1.75rem] border border-border bg-white p-8 block transition-colors hover:border-navy/30"
                >
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-navy-soft">
                    <Icon className="w-6 h-6 text-navy" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight mt-6 mb-3 text-ink">{band.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4 line-clamp-3">{band.description}</p>
                  <span className="text-sm font-medium text-navy">View band page →</span>
                </Link>
              )
            })}
          </div>

          <h2 className="text-3xl leading-[1.08] text-balance text-navy-deep md:text-5xl mb-10">Other Committees</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {legacyCommittees.map((committee, index) => {
              const Icon = committee.icon
              return (
                <div key={index} className="rounded-[1.75rem] border border-border bg-white p-8 shadow-sm">
                  <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-navy-soft">
                    <Icon className="w-6 h-6 text-navy" />
                  </div>
                  <h3 className="text-xl font-bold tracking-tight mt-6 mb-3 text-ink">{committee.name}</h3>
                  <p className="text-muted-foreground text-sm mb-4">{committee.description}</p>
                  <p className="text-sm text-muted-foreground mb-2">
                    <span className="font-medium text-ink/80">Focus:</span> {committee.focus}
                  </p>
                  <ul className="text-sm text-muted-foreground space-y-1 mb-4">
                    {committee.activities.map((a) => (
                      <li key={a}>• {a}</li>
                    ))}
                  </ul>
                  <p className="text-sm text-muted-foreground">
                    {[committee.leader, committee.meetingTime].filter(Boolean).join(" · ")}
                  </p>
                </div>
              )
            })}
          </div>
        </section>

        <section className="text-center">
          <div className="rounded-[1.75rem] border border-border bg-white p-10 shadow-sm">
            <h2 className="text-3xl leading-[1.08] text-balance text-navy-deep md:text-5xl">Ready to Serve?</h2>
            <p className="text-lg text-muted-foreground mb-8 max-w-2xl mx-auto">
              Every member has unique gifts that can contribute to our ministry. Find your place and
              make a difference.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" className="px-8 font-semibold" asChild>
                <Link href="/#contact">Contact Leadership</Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/bands">View All Bands</Link>
              </Button>
            </div>
          </div>
        </section>
      </MinistryContent>
    </MinistryPageShell>
  )
}
