#!/usr/bin/env node
/**
 * Builds the CBU SDA PCM mobile app's brand assets around the PCM shield:
 *   brand-kit/        app icon, splash, posters
 *   mobile/assets/    app icon, adaptive icon, favicon, splash, posters
 *
 *   node scripts/brand/build.mjs        (needs Google Chrome installed for the PNGs)
 */
import fs from 'node:fs'
import path from 'node:path'
import puppeteer from 'puppeteer-core'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const r = (...p) => path.join(root, ...p)
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'

export const C = { navy: '#0f2d6e', navyDeep: '#0a1f4d', gold: '#d9a441', ink: '#0B0F12', linen: '#fafbfc', white: '#ffffff' }
export const MINISTRY_SHORT = 'CBU SDA PCM'

const write = (file, data) => {
  fs.mkdirSync(path.dirname(file), { recursive: true })
  fs.writeFileSync(file, data)
}

async function png(page, html, file, width, height, { transparent = false } = {}) {
  await page.setViewport({ width, height, deviceScaleFactor: 1 })
  await page.setContent(html, { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  fs.mkdirSync(path.dirname(file), { recursive: true })
  await page.screenshot({ path: file, omitBackground: transparent, clip: { x: 0, y: 0, width, height } })
}

const dataUri = (file) => `data:${file.endsWith('.png') ? 'image/png' : 'image/jpeg'};base64,${fs.readFileSync(file).toString('base64')}`

// ───────────────────────── Posters ─────────────────────────

const FONT_CSS = `
@font-face{font-family:FB;src:url(${dataUri(r('brand-kit/fonts/Fraunces_700Bold.ttf')).replace('image/jpeg', 'font/ttf')})}
@font-face{font-family:FI;src:url(${dataUri(r('brand-kit/fonts/Fraunces_400Regular_Italic.ttf')).replace('image/jpeg', 'font/ttf')})}
*{box-sizing:border-box;margin:0}
body{width:1080px;height:1350px;font-family:-apple-system,"Helvetica Neue",Arial,sans-serif;color:#fff;overflow:hidden}
.eyebrow{font:800 22px/1 -apple-system,"Helvetica Neue",sans-serif;letter-spacing:.22em;text-transform:uppercase;color:${C.gold}}
.h{font-family:FB;letter-spacing:-.02em;line-height:.98}
.i{font-family:FI;color:${C.gold}}
`

function poster({ photo, eyebrow, title, accent, lines = [], verse, cta, wordmark, tone = 'photo' }) {
  const bg =
    tone === 'navy'
      ? `background:${C.navy}`
      : `background:${C.navyDeep} url(${photo}) center/cover`
  const overlay =
    tone === 'navy'
      ? `<div style="position:absolute;inset:0;background:radial-gradient(900px 600px at 85% 0%,rgba(217,164,65,.22),transparent 60%),radial-gradient(700px 500px at 0% 100%,rgba(255,255,255,.08),transparent 60%)"></div>`
      : `<div style="position:absolute;inset:0;background:linear-gradient(180deg,rgba(10,31,77,.55) 0%,rgba(10,31,77,.35) 30%,rgba(10,31,77,.82) 62%,rgba(10,31,77,.97) 100%)"></div>`
  return `<html><head><style>${FONT_CSS}</style></head><body style="position:relative;${bg}">
${overlay}
<div style="position:absolute;inset:0;padding:72px 80px;display:flex;flex-direction:column">
  <div style="display:flex;align-items:center;justify-content:space-between">
    <div style="height:84px">${wordmark}</div>
  </div>
  <div style="flex:1"></div>
  <p class="eyebrow">${eyebrow}</p>
  <h1 class="h" style="font-size:${title.length > 16 ? 112 : 132}px;margin-top:26px">${title}${accent ? `<br/><span class="i" style="font-size:.86em">${accent}</span>` : ''}</h1>
  ${lines.length ? `<div style="margin-top:44px;display:flex;flex-direction:column;gap:14px">${lines
    .map(([k, v]) => `<div style="display:flex;gap:22px;font-size:32px;line-height:1.25"><span style="width:150px;flex:none;color:rgba(255,255,255,.6);font-weight:600">${k}</span><span style="font-weight:700">${v}</span></div>`)
    .join('')}</div>` : ''}
  ${verse ? `<p style="margin-top:44px;font-family:FI;font-size:34px;line-height:1.35;color:rgba(255,255,255,.88)">“${verse[0]}”<br/><span style="font-family:-apple-system,sans-serif;font-size:22px;letter-spacing:.14em;text-transform:uppercase;color:${C.gold};font-weight:800">${verse[1]}</span></p>` : ''}
  ${cta ? `<div style="margin-top:48px;align-self:flex-start;background:${C.gold};color:${C.ink};font-weight:800;font-size:30px;padding:22px 40px;border-radius:999px">${cta}</div>` : ''}
  <div style="margin-top:56px;padding-top:28px;border-top:2px solid rgba(255,255,255,.18);display:flex;justify-content:space-between;font-size:22px;font-weight:700;letter-spacing:.12em;text-transform:uppercase;color:rgba(255,255,255,.7)">
    <span>${MINISTRY_SHORT}</span><span>Copperbelt University · Kitwe</span>
  </div>
</div></body></html>`
}

// ───────────────────────── Build ─────────────────────────

async function main() {
  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new' })
  const page = await browser.newPage()
  await page.setContent('<html><body></body></html>')

  const shield = dataUri(r('public/pcm-shield.png'))
  for (const dir of ['app-icon', 'splash', 'posters/png']) fs.rmSync(r('brand-kit', dir), { recursive: true, force: true })

  // App icon (square, opaque), Android adaptive foreground (safe zone), favicon
  const icon = (size, ratio, bg, radius = 0) =>
    `<html><body style="margin:0;background:transparent"><div style="width:${size}px;height:${size}px;border-radius:${radius}px;background:${bg};display:flex;align-items:center;justify-content:center"><img src="${shield}" style="height:${Math.round(size * ratio)}px"/></div></body></html>`
  await png(page, icon(1024, 0.66, C.navy), r('brand-kit/app-icon/png/icon-1024.png'), 1024, 1024)
  await png(page, icon(1024, 0.46, 'transparent'), r('brand-kit/app-icon/png/android-adaptive-foreground.png'), 1024, 1024, { transparent: true })
  fs.copyFileSync(r('brand-kit/app-icon/png/icon-1024.png'), r('mobile/assets/images/icon.png'))
  fs.copyFileSync(r('brand-kit/app-icon/png/android-adaptive-foreground.png'), r('mobile/assets/images/adaptive-icon.png'))
  await png(page, icon(48, 0.8, C.navy, 10), r('mobile/assets/images/favicon.png'), 48, 48, { transparent: true })

  // Splash (shown on navy at 240 px wide): shield + ministry
  const splash = `<html><head><style>${FONT_CSS}body{width:1200px;height:1500px}</style></head><body style="background:transparent;display:flex;flex-direction:column;align-items:center;justify-content:center">
    <img src="${shield}" style="height:640px"/>
    <p style="margin-top:90px;font:800 120px/1 -apple-system,sans-serif;letter-spacing:-.01em;color:#fff">${MINISTRY_SHORT}</p>
    <p style="margin-top:36px;font:600 58px/1.3 -apple-system,sans-serif;color:rgba(255,255,255,.8)">Public Campus Ministries</p>
  </body></html>`
  await png(page, splash, r('brand-kit/splash/png/splash.png'), 1200, 1500, { transparent: true })
  fs.copyFileSync(r('brand-kit/splash/png/splash.png'), r('mobile/assets/images/splash.png'))

  // Posters
  const photo = (k) => dataUri(r('mobile/assets/images/photos', `${k}.jpg`))
  const wm = `<div style="display:flex;align-items:center;gap:22px"><img src="${shield}" style="height:84px"/><b style="font-size:36px">${MINISTRY_SHORT}</b></div>`
  const POSTERS = [
    { file: '01-welcome', photo: photo('kcm_0549'), eyebrow: 'A place to belong', title: 'Welcome to', accent: 'PCM.', lines: [['Weekly', 'Worship · Bible study · Fellowship · Service'], ['Who', 'Every student is welcome']] },
    { file: '02-sabbath-worship', photo: photo('kcm_0822'), eyebrow: 'Every Saturday', title: 'Sabbath', accent: 'Worship', lines: [['When', 'Saturdays · 10:00'], ['Who', 'All students welcome']], verse: ['Remember the sabbath day, to keep it holy.', 'Exodus 20:8'] },
    { file: '03-bible-study', photo: photo('kcm_0729'), eyebrow: 'Midweek', title: 'Bible Study', lines: [['When', 'Wednesdays · 19:00'], ['Where', 'Ministry Center – Room A'], ['Led by', 'Bible Study Band']], verse: ['Thy word is a lamp unto my feet, and a light unto my path.', 'Psalm 119:105'] },
    { file: '04-need-prayer', tone: 'navy', eyebrow: 'We pray with you', title: 'Need', accent: 'prayer?', lines: [['How', 'Send a request in the PCM app or on the website'], ['Private', 'Named or anonymous — only the prayer team sees it']], verse: ['Cast all your anxiety on him because he cares for you.', '1 Peter 5:7'] },
    { file: '05-get-the-app', photo: photo('kcm_0799'), eyebrow: 'The CBU SDA PCM app', title: 'Your ministry,', accent: 'in your pocket.', lines: [['Inside', 'Events · Bands · Prayer · Counseling · Merch'], ['Sign in', 'With your email — one account for app and web']], cta: 'pcm-pi.vercel.app' },
  ]
  fs.rmSync(r('mobile/assets/images/posters'), { recursive: true, force: true })
  for (const p of POSTERS) {
    const html = poster({ ...p, wordmark: wm })
    write(r('brand-kit/posters/html', `${p.file}.html`), html.replace(/data:[^)"']{200,}/g, '…'))
    await png(page, html, r('brand-kit/posters/png', `${p.file}.png`), 1080, 1350)
    for (const dest of ['mobile/assets/images/posters']) {
      fs.mkdirSync(r(dest), { recursive: true })
      fs.copyFileSync(r('brand-kit/posters/png', `${p.file}.png`), r(dest, `${p.file}.png`))
    }
  }
  fs.rmSync(r('brand-kit/posters/html'), { recursive: true, force: true })

  await browser.close()
  console.log('✓ App icon, splash and 5 posters')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
