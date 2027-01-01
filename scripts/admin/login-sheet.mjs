#!/usr/bin/env node
/**
 * Printable login sheets (git-ignored, contain passwords):
 *   reports/PCM-Leader-Logins.pdf      every dashboard login
 *   reports/PCM-<Name>-Login.pdf       one leader only, to hand over: --only music@cbupcm.online
 *
 *   node scripts/admin/login-sheet.mjs [--only email]      Needs Google Chrome.
 */
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'
import { root, withPasswords } from './accounts.mjs'

const SITE = 'cbupcm.online'
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null
const accounts = withPasswords().filter((a) => !only || a.email === only)
if (!accounts.length) throw new Error(`No login for ${only}`)

const file = (f, type) => `data:${type};base64,${fs.readFileSync(path.join(root, f)).toString('base64')}`
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;')
const groups = [...new Set(accounts.map((a) => a.group))]
const steps = !only ? '' : accounts[0].office === 'elder'
  ? `<ol><li>Go to <b>${SITE}/admin</b> and sign in with the email and password above.</li>
     <li>Your dashboard opens with the overview. Choose a report at the top: Members, Executive &amp; leaders, Events and more.</li>
     <li>Choose a period, such as the last 30 days.</li>
     <li>Press <b>Full report (PDF)</b> for everything, <b>This report (PDF)</b> for one report, or <b>Spreadsheet</b> above any list.</li>
     <li>Reports hold members’ personal details, so keep the files private.</li></ol>`
  : `<ol><li>Go to <b>${SITE}/login</b> and sign in with the email and password above.</li>
     <li>Open your dashboard: <b>${SITE}${accounts[0].panel}</b></li>
     <li>Under <b>Band Details</b>, add your meeting time and place. Under <b>Leadership</b>, add the leader’s name.</li>
     <li>Post announcements and events, and see who has joined under <b>Members</b>.</li></ol>`

const html = `<!doctype html><meta charset="utf-8"><style>
@font-face{font-family:J;src:url(${file('scripts/video/register/jakarta.woff2', 'font/woff2')});font-weight:200 800}
@page{size:A4;margin:16mm 15mm}*{box-sizing:border-box}
body{margin:0;font:10pt/1.45 J,sans-serif;color:#0b0f12;-webkit-print-color-adjust:exact}
header{display:flex;align-items:center;gap:5mm;background:#0f2d6e;color:#fff;border-radius:6mm;padding:7mm 8mm}
header img{height:17mm}h1{font-size:21pt;line-height:1.1;letter-spacing:-.03em;margin:0}header p{margin:1mm 0 0;opacity:.85}
h2{font-size:12.5pt;color:#0a1f4d;margin:5mm 0 .5mm}table{width:100%;border-collapse:collapse;table-layout:fixed}
th{text-align:left;font-size:8pt;color:#5b6472;font-weight:600;padding:1.5mm 2mm 1.5mm 0}td{border-top:.3mm solid #e3e7ee;padding:1.75mm 2mm 1.75mm 0;font-size:8.5pt;overflow-wrap:anywhere}
.pw{font:700 9pt ui-monospace,Menlo,monospace}tr{break-inside:avoid}.note{margin-top:7mm;padding:4mm 5mm;background:#fbf1dd;border-radius:4mm;font-size:9pt}
.one{margin-top:8mm;background:#e8edf7;border-radius:6mm;padding:8mm}.one dt{color:#5b6472;font-size:9pt}.one dd{margin:0 0 5mm;font-size:16pt;font-weight:700;letter-spacing:-.01em}.one dd:last-child{margin:0}.one .pw{font-size:16pt}
ol{margin:8mm 0 0;padding-left:6mm;font-size:11pt}li{margin-bottom:3mm}
</style><header><img src="${file('public/pcm-shield.png', 'image/png')}"><div><h1>${only ? esc(accounts[0].title) : 'Leader logins'}</h1><p>CBU SDA PCM dashboard${only ? ' login' : 's'} · ${SITE}</p></div></header>
${only
  ? `<dl class="one"><dt>Sign in at</dt><dd>${SITE}/login</dd><dt>Email</dt><dd>${accounts[0].email}</dd><dt>Password</dt><dd class="pw">${esc(accounts[0].password)}</dd></dl>${steps}`
  : groups.map((g) => `<h2>${esc(g)}</h2><table><tr><th style="width:27%">Role</th><th style="width:28%">Email</th><th style="width:18%">Password</th><th>Dashboard</th></tr>${accounts.filter((a) => a.group === g).map((a) => `<tr><td>${esc(a.title)}</td><td>${a.email}</td><td class="pw">${esc(a.password)}</td><td style="font-size:7.6pt">${a.panel}</td></tr>`).join('')}</table>`).join('')}
<p class="note"><b>Private.</b> Share ${only ? 'this only with the person who holds this role' : 'each login only with the person who holds that role'}. These email addresses are not real inboxes, so “Forgot password?” will not work. Ask the PCM developer for a new password.</p>`

const browser = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new' })
const page = await browser.newPage()
await page.setContent(html, { waitUntil: 'load' })
await page.evaluate(() => document.fonts.ready)
const out = path.join(root, 'reports', only ? `PCM-${accounts[0].email.split('@')[0].replace('.', '-').replace(/(^|-)./g, (c) => c.toUpperCase())}-Login.pdf` : 'PCM-Leader-Logins.pdf')
fs.mkdirSync(path.dirname(out), { recursive: true })
await page.pdf({ path: out, format: 'A4', printBackground: true, preferCSSPageSize: true })
fs.chmodSync(out, 0o600)
await browser.close()
console.log(`✓ Wrote ${path.relative(root, out)}`)
