/** Draws reports as an A4 landscape PDF in the browser. Loaded only when someone presses Download. */
import { BRAND } from '@/lib/brand'
import type { Chart, Report } from '@/lib/reports'

type RGB = [number, number, number]
const NAVY: RGB = [15, 45, 110]
const INK: RGB = [11, 15, 18]
const MUTED: RGB = [91, 100, 114]
const SOFT: RGB = [232, 237, 247]
const LINE: RGB = [228, 231, 236]
const M = 14

/** The PDF's built-in font covers Western European letters only */
export const plain = (v: string | number) =>
  String(v)
    .replace(/[‘’]/g, "'")
    .replace(/[“”]/g, '"')
    .replace(/[–—]/g, '-')
    .replace(/…/g, '...')
    .replace(/[ŁłĐđŊŋ]/g, (c) => ({ Ł: 'L', ł: 'l', Đ: 'D', đ: 'd', Ŋ: 'N', ŋ: 'n' })[c]!)
    .replace(/[^\x20-\xff]/g, (c) => c.normalize('NFKD').replace(/[^\x20-\xff]/g, '') || '?')

async function logo(): Promise<string | null> {
  try {
    const blob = await (await fetch('/pcm-shield.png')).blob()
    return await new Promise((done, fail) => {
      const r = new FileReader()
      r.onload = () => done(r.result as string)
      r.onerror = fail
      r.readAsDataURL(blob)
    })
  } catch {
    return null
  }
}

export async function reportPdf(reports: Report[], opts: { title: string; period: string; by: string; missing: string[] }): Promise<Blob> {
  const [{ jsPDF }, { autoTable }, shield] = await Promise.all([import('jspdf'), import('jspdf-autotable'), logo()])
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' })
  const W = doc.internal.pageSize.getWidth()
  const H = doc.internal.pageSize.getHeight()
  const bottom = H - 16
  let y = 0

  const text = (s: string | number, x: number, ty: number, size: number, color: RGB, bold = false, align: 'left' | 'right' = 'left') => {
    doc.setFont('helvetica', bold ? 'bold' : 'normal').setFontSize(size).setTextColor(...color)
    doc.text(plain(s), x, ty, { align })
  }
  const clip = (s: string, width: number) => {
    let t = plain(s)
    if (doc.getTextWidth(t) <= width) return t
    while (t && doc.getTextWidth(`${t}...`) > width) t = t.slice(0, -1)
    return `${t}...`
  }
  const room = (need: number) => {
    if (y + need <= bottom) return
    doc.addPage()
    y = M + 4
  }

  doc.setFillColor(...NAVY).rect(0, 0, W, 38, 'F')
  if (shield) {
    doc.setFillColor(255, 255, 255).roundedRect(M, 7, 21, 24, 3, 3, 'F')
    doc.addImage(shield, 'PNG', M + 2.4, 9, 16.2, 20)
  }
  text(opts.title, M + 27, 17, 20, [255, 255, 255], true)
  text(BRAND.ministry, M + 27, 24, 10.5, [255, 255, 255])
  text(`Period: ${opts.period}   |   Made ${new Date().toLocaleString('en-GB', { dateStyle: 'long', timeStyle: 'short' })} by ${opts.by}`, M + 27, 30, 9, SOFT)
  y = 48
  if (opts.missing.length) {
    text(`Could not be read, so not included: ${opts.missing.join(', ')}.`, M, y, 9, [180, 35, 24], true)
    y += 8
  }

  const chartHeight = (c: Chart) => 12 + (c.kind === 'columns' ? 46 : Math.max(1, c.data.length) * 6.2)

  const drawChart = (c: Chart, x: number, top: number, w: number) => {
    text(c.title, x, top + 4, 10.5, INK, true)
    const max = Math.max(1, ...c.data.map((b) => b[1]))
    if (!c.data.some((b) => b[1])) return text('Nothing recorded in this period.', x, top + 12, 9, MUTED)
    if (c.kind === 'bars') {
      const labelW = Math.min(w * 0.45, 62)
      c.data.forEach(([label, n], i) => {
        const ty = top + 9 + i * 6.2
        doc.setFont('helvetica', 'normal').setFontSize(8.5)
        text(clip(label, labelW - 2), x, ty + 3.1, 8.5, INK)
        if (n) doc.setFillColor(...NAVY).rect(x + labelW, ty, Math.max(0.6, ((w - labelW - 14) * n) / max), 4, 'F')
        text(n, x + labelW + ((w - labelW - 14) * n) / max + 2, ty + 3.1, 8.5, INK, true)
      })
      return
    }
    const base = top + 48
    const slot = w / c.data.length
    const bw = Math.min(8, slot * 0.7)
    const every = Math.ceil(c.data.length / Math.max(1, Math.floor(w / 15)))
    doc.setDrawColor(...LINE).setLineWidth(0.2).line(x, base, x + w, base)
    c.data.forEach(([label, n], i) => {
      const cx = x + slot * i + slot / 2
      const h = (32 * n) / max
      if (n) {
        doc.setFillColor(...NAVY).rect(cx - bw / 2, base - h, bw, h, 'F')
        text(n, cx + doc.getTextWidth(String(n)) / 2, base - h - 1.5, 7.5, INK, true, 'right')
      }
      if (i % every === 0) {
        doc.setFont('helvetica', 'normal').setFontSize(7.5)
        text(label, cx - doc.getTextWidth(label) / 2, base + 4, 7.5, MUTED)
      }
    })
  }

  reports.forEach((r, index) => {
    if (index) {
      doc.addPage()
      y = M + 6
    }
    text(r.title, M, y, 17, NAVY, true)
    y += 6
    text(r.description, M, y, 9.5, MUTED)
    y += 6

    const perRow = 4
    const gap = 4
    const tw = (W - 2 * M - gap * (perRow - 1)) / perRow
    r.stats.forEach((s, i) => {
      if (i % perRow === 0) room(24)
      const x = M + (i % perRow) * (tw + gap)
      doc.setFillColor(...SOFT).roundedRect(x, y, tw, 20, 2.5, 2.5, 'F')
      text(s.label, x + 4, y + 5.5, 8.5, MUTED)
      text(s.value, x + 4, y + 13, 15, INK, true)
      if (s.note) {
        doc.setFont('helvetica', 'normal').setFontSize(7)
        text(clip(s.note, tw - 8), x + 4, y + 17.3, 7, MUTED)
      }
      if (i % perRow === perRow - 1 || i === r.stats.length - 1) y += 24
    })
    y += 2

    const cw = (W - 2 * M - 12) / 2
    for (let i = 0; i < r.charts.length; i += 2) {
      const pair = r.charts.slice(i, i + 2)
      const h = Math.max(...pair.map(chartHeight))
      room(h)
      pair.forEach((c, j) => drawChart(c, M + j * (cw + 12), y, cw))
      y += h + 5
    }

    for (const t of r.tables) {
      room(26)
      text(`${t.title} (${t.rows.length})`, M, y + 4, 11.5, INK, true)
      y += 7
      if (!t.rows.length) {
        text(t.empty, M, y + 4, 9, MUTED)
        y += 12
        continue
      }
      const keep = t.columns.map((c, i) => (c.csvOnly ? -1 : i)).filter((i) => i >= 0)
      autoTable(doc, {
        startY: y,
        margin: { left: M, right: M, top: M, bottom: 16 },
        head: [keep.map((i) => plain(t.columns[i].label))],
        body: t.rows.map((row) => keep.map((i) => plain(row[i]))),
        styles: { font: 'helvetica', fontSize: keep.length > 9 ? 7 : 8.5, cellPadding: 1.6, textColor: INK, lineColor: LINE, lineWidth: 0.1, overflow: 'linebreak' },
        headStyles: { fillColor: NAVY, textColor: 255, fontStyle: 'bold' },
        // Dates stay on one line
        columnStyles: Object.fromEntries(keep.flatMap((i, n) => (/^(Registered|Joined|Applied|Ordered|Signed up|Date|Published)$/.test(t.columns[i].label) ? [[n, { minCellWidth: keep.length > 9 ? 18 : 23 }]] : []))),
        alternateRowStyles: { fillColor: [250, 251, 252] },
        rowPageBreak: 'avoid',
      })
      y = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY + 8
    }
  })

  const pages = doc.getNumberOfPages()
  for (let p = 1; p <= pages; p++) {
    doc.setPage(p)
    text('Private: for PCM leadership only. Keep members’ details safe.', M, H - 7, 8, MUTED)
    text(`Page ${p} of ${pages}`, W - M, H - 7, 8, MUTED, false, 'right')
  }
  return doc.output('blob')
}
