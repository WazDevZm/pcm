#!/usr/bin/env node
/**
 * Makes the downloadable PCM posters in public/posters (1080 × 1350) and the logo used in emails.
 *
 *   npm run posters      (needs Google Chrome installed and an internet connection for the font)
 */
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const r = (...p) => path.join(root, ...p)
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const data = (file, type) => `data:image/${type};base64,${fs.readFileSync(r(file)).toString('base64')}`

const POSTERS = [
  { file: 'welcome', photo: 'public/Slider/KCM_0549.jpg', at: '45% 50%', title: 'Welcome to PCM', lines: ['Worship, Bible study,', 'fellowship and service'], tag: 'Every student is welcome' },
  { file: 'sabbath-worship', photo: 'public/Slider/KCM_0822.jpg', at: '50% 50%', title: 'Sabbath worship', lines: ['Every Saturday', '10:00 AM'], tag: 'All students welcome' },
  { file: 'bible-study', photo: 'public/Slider/KCM_0799.jpg', at: '55% 50%', title: 'Midweek Bible study', lines: ['Wednesdays, 7:00 PM', 'Ministry Center – Room A'], tag: 'Bible Study Band' },
  { file: 'witnessing', photo: 'public/Features/KCM_0729.jpg', at: '50% 50%', title: 'Tell someone about Jesus', lines: ['Fridays, 6:00 PM'], tag: 'Witnessing Band' },
  { file: 'need-prayer', title: 'Need prayer?', lines: ['Send a request on our website,', 'with your name or without it'], tag: '1 Peter 5:7' },
]

const shield = data('public/pcm-shield.png', 'png')
const page = (body, css = '') => `<html><head>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;700;800&display=block">
<style>*{box-sizing:border-box;margin:0}body{font-family:"Plus Jakarta Sans";${css}}</style></head><body>${body}</body></html>`

const poster = (p) => page(`
${p.photo ? `<div style="position:absolute;inset:0 0 520px;background:url(${data(p.photo, 'jpeg')}) ${p.at}/cover"></div>` : ''}
<div style="position:absolute;inset:0;background:${p.photo ? 'linear-gradient(180deg,rgba(10,31,77,.55) 0,rgba(10,31,77,0) 22%,rgba(10,31,77,0) 34%,#0a1f4d 62%)' : 'radial-gradient(60% 45% at 100% 100%,rgba(217,164,65,.55),transparent),radial-gradient(70% 50% at 0 0,#2a51a3,transparent)'}"></div>
<div style="position:absolute;inset:0;padding:72px;display:flex;flex-direction:column;color:#fff">
  <div style="display:flex;align-items:center;gap:22px"><img src="${shield}" style="height:104px"><div><p style="font-size:36px;font-weight:800;letter-spacing:-.02em">CBU SDA PCM</p><p style="font-size:22px;opacity:.85">Public Campus Ministries</p></div></div>
  <div style="margin-top:auto">
    <h1 style="font-size:124px;line-height:1.02;letter-spacing:-.045em;font-weight:800;text-wrap:balance">${p.title}</h1>
    <p style="margin-top:34px;font-size:42px;line-height:1.35;font-weight:500">${p.lines.join('<br>')}</p>
    <div style="margin-top:48px;display:flex;justify-content:space-between;align-items:center"><span style="background:#d9a441;color:#0b0f12;font-size:32px;font-weight:700;padding:20px 38px;border-radius:99px">${p.tag}</span><span style="font-size:26px;opacity:.85">Copperbelt University, Kitwe</span></div>
  </div>
</div>`, 'position:relative;width:1080px;height:1350px;overflow:hidden;background:#0f2d6e')

const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
const shoot = async (html, width, height, options) => {
  const tab = await browser.newPage()
  await tab.setViewport({ width, height, deviceScaleFactor: 1 })
  await tab.setContent(html, { waitUntil: 'networkidle0' })
  if (!(await tab.evaluate(async () => { await document.fonts.ready; return document.fonts.check('800 40px "Plus Jakarta Sans"') && document.fonts.size > 0 }))) throw new Error('The Plus Jakarta Sans font did not load')
  await tab.screenshot(options)
  await tab.close()
}

fs.mkdirSync(r('public/posters'), { recursive: true })
for (const p of POSTERS) await shoot(poster(p), 1080, 1350, { path: r('public/posters', `${p.file}.jpg`), type: 'jpeg', quality: 88 })
// Twice the size it is shown at, so it stays sharp. Email apps can't show SVG.
await shoot(page(`<div style="display:flex;align-items:center;gap:20px;color:#fff"><img src="${shield}" style="height:96px"><div><p style="font-size:38px;font-weight:800;letter-spacing:-.02em">CBU SDA PCM</p><p style="font-size:22px">Public Campus Ministries</p></div></div>`, 'background:transparent'), 400, 96, { path: r('public/email/cbu-pcm-white.png'), omitBackground: true })
await browser.close()
console.log(`✓ ${POSTERS.length} posters and the email logo`)
