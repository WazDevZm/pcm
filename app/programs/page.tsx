"use client"

import { Book, Users, Heart, Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { MinistryPageShell } from "@/components/layout/MinistryPageShell"
import { MinistryContent } from "@/components/layout/MinistryContent"

export default function ProgramsPage() {
  const programs = [
    {
      title: "Bible Study Groups",
      description: "Weekly in-depth study of Scripture with fellow believers",
      schedule: "Wednesdays 7:00 PM",
      location: "Campus Ministry Center",
      icon: Book
    },
    {
      title: "Youth Ministry",
      description: "Dynamic programs designed for college-age students",
      schedule: "Fridays 6:30 PM",
      location: "Student Union Building",
      icon: Users
    },
    {
      title: "Prayer & Worship",
      description: "Weekly worship services and prayer meetings",
      schedule: "Saturdays 10:00 AM",
      location: "Chapel",
      icon: Heart
    },
    {
      title: "Evangelism Training",
      description: "Learn to share your faith effectively on campus",
      schedule: "Sundays 4:00 PM",
      location: "Ministry Office",
      icon: Calendar
    }
  ]

  return (
    <MinistryPageShell
      heroImage="/Features/KCM_0729.jpg"
      title="Programs"
      subtitle="Join our ministry programs designed to strengthen your faith and build community with fellow believers."
    >
      <MinistryContent>
        <div id="programs-content">
          <div className="mb-10 max-w-2xl">
            <h2 className="text-3xl leading-[1.08] text-balance text-navy-deep md:text-5xl">Ministry Programs</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Discover opportunities to grow in faith, serve others, and build lasting relationships.
            </p>
          </div>

          <div className="space-y-6">
            {programs.map((program, index) => {
              const IconComponent = program.icon
              return (
                <div key={index} className="rounded-[1.75rem] border border-border bg-white p-8">
                  <div className="flex items-start gap-4">
                    <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-navy-soft flex-shrink-0">
                      <IconComponent className="w-6 h-6 text-navy" />
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold tracking-tight mb-2 text-ink">{program.title}</h3>
                      <p className="text-muted-foreground leading-relaxed mb-4">{program.description}</p>
                      <div className="space-y-2 text-sm text-muted-foreground">
                        <p><strong>Schedule:</strong> {program.schedule}</p>
                        <p><strong>Location:</strong> {program.location}</p>
                      </div>
                    </div>
                  </div>
                  <Button className="mt-6  px-6">
                    Learn More
                  </Button>
                </div>
              )
            })}
          </div>
        </div>
      </MinistryContent>
    </MinistryPageShell>
  )
}