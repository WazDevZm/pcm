'use client'

import { useMemo, useState } from 'react'
import Link from 'next/link'
import { ChevronDown, Download, Mail, Phone, Search, UserPlus } from 'lucide-react'
import { AdminPage, LoadingRows, useQueue } from '@/components/admin/kit'
import { Button } from '@/components/ui/button'
import { EmptyState, Notice, fieldClass } from '@/components/ui/kit'
import { DEFAULT_BANDS } from '@/lib/bands-data'
import { CBU_SCHOOLS, CHURCH_STATUS_LABEL, GENDER_LABEL, RESIDENCE_LABEL, YEARS_OF_STUDY } from '@/lib/cbu'
import { listMembers, toCsv, type DirectoryMember } from '@/lib/data/members'
import { cn } from '@/lib/utils'

const bandName = (slug: string) => DEFAULT_BANDS.find((b) => b.slug === slug)?.name ?? slug
const room = (m: DirectoryMember) =>
  [m.residence_name || RESIDENCE_LABEL[m.residence_type], m.room_number && `Room ${m.room_number}`].filter(Boolean).join(', ')

function download(members: DirectoryMember[]) {
  const csv = toCsv(
    ['Name', 'Student number', 'Gender', 'Phone', 'Email', 'School', 'Programme', 'Year', 'Residence', 'Hostel or boarding house', 'Room', 'Church', 'Home church', 'Band interests', 'Registered'],
    members.map((m) => [
      m.name, m.student_number, GENDER_LABEL[m.gender], m.phone, m.email, m.school, m.programme, m.year_of_study,
      RESIDENCE_LABEL[m.residence_type], m.residence_name, m.room_number, m.church_status && CHURCH_STATUS_LABEL[m.church_status],
      m.home_church, m.band_interests.map(bandName).join('; '), m.created_at.slice(0, 10),
    ])
  )
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }))
  const a = document.createElement('a')
  a.href = url
  a.download = `pcm-members-${new Date().toISOString().slice(0, 10)}.csv`
  a.click()
  URL.revokeObjectURL(url)
}

export default function MemberDirectoryPage() {
  const { rows, error } = useQueue(listMembers, [])
  const [search, setSearch] = useState('')
  const [school, setSchool] = useState('')
  const [year, setYear] = useState('')
  const [residence, setResidence] = useState('')
  const [openId, setOpenId] = useState<string | null>(null)

  const members = useMemo(() => {
    const words = search.toLowerCase().split(/\s+/).filter(Boolean)
    return (rows ?? []).filter((m) => {
      if (school && m.school !== school) return false
      if (year && String(m.year_of_study) !== year) return false
      if (residence && m.residence_type !== residence) return false
      const text = [m.name, m.email, m.phone, m.student_number, m.programme, m.residence_name, m.room_number].join(' ').toLowerCase()
      return words.every((w) => text.includes(w))
    })
  }, [rows, search, school, year, residence])

  const filtered = Boolean(search || school || year || residence)
  const clear = () => {
    setSearch('')
    setSchool('')
    setYear('')
    setResidence('')
  }

  return (
    <AdminPage
      title="Member directory"
      description="Everyone who registered as a PCM member. Only leaders and admins can see this page."
      actions={
        <>
        <Button asChild variant="gold">
          <Link href="/admin/members/new"><UserPlus /> Register a member</Link>
        </Button>
        <Button variant="outline" onClick={() => download(members)} disabled={!members.length}>
          <Download /> Download {filtered ? 'these' : 'all'} (CSV)
        </Button>
        </>
      }
    >
      <div className="mb-6 grid gap-3 md:grid-cols-[1.6fr_1.4fr_0.8fr_1fr]">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <input type="search" aria-label="Search members" placeholder="Name, number, room…" value={search} onChange={(e) => setSearch(e.target.value)} className={cn(fieldClass, 'pl-11')} />
        </div>
        <select aria-label="School" value={school} onChange={(e) => setSchool(e.target.value)} className={cn(fieldClass, 'select-field')}>
          <option value="">All schools</option>
          {CBU_SCHOOLS.map((s) => <option key={s}>{s}</option>)}
        </select>
        <select aria-label="Year of study" value={year} onChange={(e) => setYear(e.target.value)} className={cn(fieldClass, 'select-field')}>
          <option value="">All years</option>
          {YEARS_OF_STUDY.map((y) => <option key={y} value={y}>Year {y}</option>)}
        </select>
        <select aria-label="Residence" value={residence} onChange={(e) => setResidence(e.target.value)} className={cn(fieldClass, 'select-field')}>
          <option value="">All residences</option>
          {Object.entries(RESIDENCE_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </div>

      {error && <Notice tone="error" className="mb-6">Could not load members: {error}</Notice>}

      {rows === null ? (
        <LoadingRows />
      ) : members.length === 0 ? (
        !error && (
          <EmptyState
            title={filtered ? 'No members match' : 'No members yet'}
            body={filtered ? 'Try fewer filters.' : 'Members appear here as soon as they register on the Join page.'}
            action={filtered ? <Button variant="outline" onClick={clear}>Clear filters</Button> : undefined}
          />
        )
      ) : (
        <>
          <p className="mb-3 text-sm text-muted-foreground" role="status">
            {members.length} {members.length === 1 ? 'member' : 'members'}
            {filtered && ` of ${rows.length}`}
          </p>
          <ul className="divide-y divide-border overflow-hidden rounded-2xl border border-border bg-white">
            {members.map((m) => {
              const open = openId === m.user_id
              return (
                <li key={m.user_id}>
                  <button
                    type="button"
                    aria-expanded={open}
                    onClick={() => setOpenId(open ? null : m.user_id)}
                    className="grid w-full grid-cols-[1fr_auto] items-center gap-x-4 gap-y-1 px-5 py-4 text-left transition-colors hover:bg-canvas md:grid-cols-[1.2fr_1.5fr_1fr_auto]"
                  >
                    <span className="min-w-0">
                      <span className="block truncate font-bold">{m.name}</span>
                      <span className="block text-sm text-muted-foreground">{m.student_number}</span>
                    </span>
                    <span className="col-start-1 min-w-0 text-sm md:col-start-auto">
                      <span className="block truncate font-semibold">{m.programme}, Year {m.year_of_study}</span>
                      <span className="block truncate text-muted-foreground">{m.school}</span>
                    </span>
                    <span className="col-start-1 truncate text-sm text-muted-foreground md:col-start-auto">{room(m)}</span>
                    <ChevronDown className={cn('col-start-2 row-start-1 h-5 w-5 text-navy transition-transform md:col-start-4', open && 'rotate-180')} />
                  </button>
                  {open && (
                    <div className="fold-down grid gap-5 border-t border-border bg-canvas px-5 py-5 text-sm md:grid-cols-3">
                      <div className="space-y-2">
                        {m.phone && <a href={`tel:${m.phone.replace(/[^\d+]/g, '')}`} className="flex items-center gap-2 font-semibold text-navy"><Phone className="h-4 w-4" /> {m.phone}</a>}
                        <a href={`mailto:${m.email}`} className="flex items-center gap-2 break-all font-semibold text-navy"><Mail className="h-4 w-4 shrink-0" /> {m.email}</a>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Church</p>
                        <p className="mt-1 font-semibold">{m.church_status ? CHURCH_STATUS_LABEL[m.church_status] : 'Not given'}{m.home_church && `, ${m.home_church}`}</p>
                        <p className="mt-3 text-muted-foreground">Gender</p>
                        <p className="mt-1 font-semibold">{GENDER_LABEL[m.gender]}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Wants to try</p>
                        <p className="mt-1 font-semibold">{m.band_interests.length ? m.band_interests.map(bandName).join(', ') : 'Not given'}</p>
                      </div>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </>
      )}
    </AdminPage>
  )
}
