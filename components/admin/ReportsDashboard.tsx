'use client'

import { useEffect, useMemo, useState } from 'react'
import { Download, FileText, Loader2, RefreshCw, Search } from 'lucide-react'
import { toast } from 'sonner'
import { AdminPage, LoadingRows, StatusTabs } from '@/components/admin/kit'
import { useAuth } from '@/components/auth/AuthProvider'
import { Button } from '@/components/ui/button'
import { Notice, cardClass, fieldClass } from '@/components/ui/kit'
import { OFFICE_LABEL } from '@/lib/brand'
import { toCsv } from '@/lib/data/members'
import { getReportData, type ReportData } from '@/lib/data/reports'
import { download } from '@/lib/download'
import { PERIODS, buildReports, type Chart, type PeriodId, type Report, type Table } from '@/lib/reports'
import { cn } from '@/lib/utils'

const today = () => {
  const d = new Date()
  return [d.getFullYear(), d.getMonth() + 1, d.getDate()].map((n) => String(n).padStart(2, '0')).join('-')
}
const slug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')

function Bars({ data }: { data: Chart['data'] }) {
  const max = Math.max(1, ...data.map((b) => b[1]))
  const total = data.reduce((n, b) => n + b[1], 0)
  return (
    <ul className="space-y-2.5">
      {data.map(([label, n]) => (
        <li key={label} title={`${label}: ${n} (${total ? Math.round((n / total) * 100) : 0}%)`} className="grid grid-cols-[minmax(0,9.5rem)_1fr] items-center gap-3 text-sm sm:grid-cols-[minmax(0,13rem)_1fr]">
          <span className="leading-snug text-ink">{label}</span>
          <span className="flex items-center gap-2">
            {n > 0 && <span className="h-4 rounded-r bg-navy" style={{ width: `calc((100% - 3rem) * ${n / max})`, minWidth: 3 }} />}
            <span className="font-bold tabular-nums text-ink">{n}</span>
          </span>
        </li>
      ))}
    </ul>
  )
}

function Columns({ data }: { data: Chart['data'] }) {
  const [at, setAt] = useState<number | null>(null)
  const max = Math.max(1, ...data.map((b) => b[1]))
  const every = Math.ceil(data.length / 6)
  const peak = data.findIndex((b) => b[1] === max)
  const shown = at ?? peak
  return (
    <div>
      <p className="mb-3 text-sm text-muted-foreground" aria-live="polite">
        <b className="text-ink">{data[shown]?.[1]}</b> in {data[shown]?.[0]}{at === null && data.length > 1 && ', the busiest'}
      </p>
      <div className="flex h-44 items-stretch border-b border-border" onMouseLeave={() => setAt(null)}>
        {data.map(([label, n], i) => (
          <button
            key={`${label}-${i}`}
            type="button"
            aria-label={`${label}: ${n}`}
            onMouseEnter={() => setAt(i)}
            onFocus={() => setAt(i)}
            onBlur={() => setAt(null)}
            onClick={() => setAt(i)}
            className="group flex min-w-0 flex-1 items-end justify-center px-px focus:outline-none"
          >
            <span className={cn('w-full max-w-6 rounded-t transition-colors group-focus-visible:ring-2 group-focus-visible:ring-gold', i === shown ? 'bg-navy' : 'bg-navy/55')} style={{ height: `${(n / max) * 100}%` }} />
          </button>
        ))}
      </div>
      <div className="mt-2 flex text-xs text-muted-foreground" aria-hidden>
        {data.map(([label], i) => (
          <span key={`${label}-${i}`} className="flex min-w-0 flex-1 justify-center">
            <span className="whitespace-nowrap">{i % every === 0 ? label : ''}</span>
          </span>
        ))}
      </div>
    </div>
  )
}

function ChartCard({ chart, wide }: { chart: Chart; wide?: boolean }) {
  return (
    <figure className={cn(cardClass, 'min-w-0 p-5 md:p-6', wide && 'lg:col-span-2')}>
      <figcaption className="mb-4 font-bold text-ink">{chart.title}</figcaption>
      {!chart.data.some((b) => b[1]) ? (
        <p className="text-sm text-muted-foreground">Nothing recorded in this period.</p>
      ) : chart.kind === 'columns' ? (
        <Columns data={chart.data} />
      ) : (
        <Bars data={chart.data} />
      )}
    </figure>
  )
}

const FIRST = 20

function TableCard({ table, file }: { table: Table; file: string }) {
  const [search, setSearch] = useState('')
  const [all, setAll] = useState(false)
  const terms = search.toLowerCase().split(/\s+/).filter(Boolean)
  const found = table.rows.filter((r) => {
    const line = r.join(' ').toLowerCase()
    return terms.every((t) => line.includes(t))
  })
  const rows = all ? found : found.slice(0, FIRST)
  return (
    <section className={cn(cardClass, 'min-w-0 overflow-hidden')}>
      <div className="flex flex-wrap items-center gap-3 p-5">
        <h2 className="mr-auto text-lg text-ink">
          {table.title} <span className="font-normal text-muted-foreground">{terms.length ? `${found.length} of ${table.rows.length}` : table.rows.length}</span>
        </h2>
        {table.rows.length > 5 && (
          <label className="relative w-full sm:w-60">
            <span className="sr-only">Search {table.title}</span>
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input type="search" placeholder="Search" value={search} onChange={(e) => setSearch(e.target.value)} className={cn(fieldClass, 'min-h-10 pl-10')} />
          </label>
        )}
        <Button
          variant="outline"
          size="sm"
          disabled={!found.length}
          onClick={() => download(toCsv(table.columns.map((c) => c.label), found), `${file}-${slug(table.title)}-${today()}.csv`)}
        >
          <Download /> Spreadsheet
        </Button>
      </div>
      {!found.length ? (
        <p className="border-t border-border px-5 py-8 text-center text-sm text-muted-foreground">{terms.length ? 'Nothing matches that search.' : table.empty}</p>
      ) : (
        <div className="overflow-x-auto border-t border-border" tabIndex={0} role="region" aria-label={table.title}>
          <table className="w-full text-left text-sm">
            <thead className="bg-canvas text-muted-foreground">
              <tr>{table.columns.map((c) => <th key={c.label} scope="col" className="whitespace-nowrap px-5 py-3 font-semibold">{c.label}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r, i) => (
                <tr key={i}>
                  {r.map((cell, j) => (
                    <td key={j} className={cn('max-w-72 px-5 py-3 align-top', j === 0 ? 'min-w-40 font-semibold text-ink' : 'text-ink/80', typeof cell === 'number' && 'tabular-nums', String(cell).length < 24 && 'whitespace-nowrap')}>
                      {cell === '' ? <span className="text-muted-foreground">Not given</span> : cell}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {found.length > FIRST && (
        <button type="button" onClick={() => setAll(!all)} className="w-full border-t border-border py-3 text-sm font-semibold text-navy hover:bg-canvas">
          {all ? 'Show fewer' : `Show all ${found.length}`}
        </button>
      )}
    </section>
  )
}

/** Charts, lists and downloads for the whole ministry. The Elder's home page, and /admin/reports for other leaders. */
export function ReportsDashboard({ home = false }: { home?: boolean }) {
  const { profile, isAdmin } = useAuth()
  const [data, setData] = useState<ReportData | null>(null)
  const [error, setError] = useState('')
  const [loadedAt, setLoadedAt] = useState<Date | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const [period, setPeriod] = useState<PeriodId>('all')
  const [tab, setTab] = useState('Overview')
  const [making, setMaking] = useState<'one' | 'full' | null>(null)

  const load = async () => {
    setRefreshing(true)
    setError('')
    try {
      setData(await getReportData(isAdmin))
      setLoadedAt(new Date())
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not load the reports')
    } finally {
      setRefreshing(false)
    }
  }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => void load(), [isAdmin])

  const reports = useMemo(() => (data ? buildReports(data, period) : []), [data, period])
  const report = reports.find((r) => r.title === tab) ?? reports[0]
  const periodLabel = PERIODS.find((p) => p.id === period)!.label

  const pdf = async (which: 'one' | 'full', chosen: Report[]) => {
    setMaking(which)
    try {
      const { reportPdf } = await import('@/lib/report-pdf')
      const title = which === 'full' ? 'Full ministry report' : `${chosen[0].title} report`
      const blob = await reportPdf(chosen, { title, period: periodLabel, by: profile?.name ?? 'PCM leadership', missing: data?.missing ?? [] })
      download(blob, `pcm-${slug(title)}-${today()}.pdf`)
      toast.success('PDF downloaded')
    } catch {
      toast.error('The PDF could not be made. Check your connection and try again.')
    } finally {
      setMaking(null)
    }
  }

  return (
    <AdminPage
      eyebrow={(profile?.office && OFFICE_LABEL[profile.office]) ?? 'PCM leadership'}
      title={home ? `Welcome, ${profile?.name ?? 'Elder'}` : 'Reports'}
      description="Sign-ups, members, leaders, bands, events and more. Download any of it as a PDF or a spreadsheet."
      actions={
        <Button variant="gold" disabled={!data || making !== null} onClick={() => pdf('full', reports)}>
          {making === 'full' ? <Loader2 className="animate-spin" /> : <FileText />} Full report (PDF)
        </Button>
      }
    >
      {error && <Notice tone="error" className="mb-6">{error}</Notice>}
      {!data || !report ? (
        !error && <LoadingRows />
      ) : (
        <>
          {data.missing.length > 0 && (
            <Notice tone="error" className="mb-6">Could not read: {data.missing.join(', ')}. Those figures show “—” or are left empty.</Notice>
          )}
          <StatusTabs options={reports.map((r) => r.title)} value={report.title} onChange={setTab} />

          <div className="mb-6 flex flex-wrap items-center gap-3">
            <select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value as PeriodId)} className={cn(fieldClass, 'select-field w-44')}>
              {PERIODS.map((p) => <option key={p.id} value={p.id}>{p.label}</option>)}
            </select>
            <Button disabled={making !== null} onClick={() => pdf('one', [report])}>
              {making === 'one' ? <Loader2 className="animate-spin" /> : <Download />} This report (PDF)
            </Button>
            <button type="button" onClick={load} disabled={refreshing} className="inline-flex items-center gap-2 text-sm font-semibold text-navy disabled:opacity-60">
              <RefreshCw className={cn('h-4 w-4', refreshing && 'animate-spin')} />
              {refreshing ? 'Updating…' : `Updated ${loadedAt?.toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}`}
            </button>
          </div>

          <p className="mb-5 max-w-2xl text-muted-foreground">{report.description}</p>
          <dl className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
            {report.stats.map((s) => (
              <div key={s.label} className={cn(cardClass, 'flex flex-col p-5')}>
                <dt className="text-sm text-muted-foreground">{s.label}</dt>
                <dd className="mt-2 text-2xl font-bold leading-none tracking-tight text-ink md:text-3xl">{s.value}</dd>
                {s.note && <dd className="mt-2 text-xs leading-snug text-muted-foreground">{s.note}</dd>}
              </div>
            ))}
          </dl>

          {report.charts.length > 0 && (
            <div className="mt-4 grid items-start gap-4 lg:grid-cols-2">
              {report.charts.map((c, i, { length }) => <ChartCard key={report.id + c.title} chart={c} wide={i === length - 1 && length % 2 === 1} />)}
            </div>
          )}
          <div className="mt-4 grid gap-4">
            {report.tables.map((t) => <TableCard key={report.id + t.title} table={t} file={`pcm-${report.id}`} />)}
          </div>
        </>
      )}
    </AdminPage>
  )
}
