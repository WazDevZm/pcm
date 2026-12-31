#!/usr/bin/env node
/**
 * "Register today" motion video (28 s, 60 fps, cut to a 120 BPM track).
 *   node scripts/video/register/build.mjs                 render both shapes
 *   node scripts/video/register/build.mjs sheet           contact sheets only, for a quick look
 * MUSIC=/path/to/track.mp3 and OUT=/folder override the defaults. Needs Chrome and ffmpeg.
 */
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { spawnSync, spawn } from 'node:child_process'
import { createRequire } from 'node:module'
const here = path.dirname(new URL(import.meta.url).pathname)
const puppeteer = createRequire(path.resolve(here, '../../../package.json'))('puppeteer-core')
const MUSIC = process.env.MUSIC || path.join(os.homedir(), 'Documents/Screenshots/Videos-and-Audio/atlasaudio-corporate-marketing-613501.mp3')
const OUT = process.env.OUT || path.join(os.homedir(), 'Desktop/CBU PCM Launch Video')
const FPS = 60, DUR = 28, WORKERS = 5, sheet = process.argv[2] === 'sheet'
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pcm-video-'))
const ff = (a) => { const r = spawnSync('ffmpeg', ['-y', '-v', 'error', ...a]); if (r.status) throw new Error(String(r.stderr)) }
/** One Chrome per worker: tabs sharing a browser stall each other and drop tiles while being captured */
const browsers = []
const launch = async () => { const b = await puppeteer.launch({ executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', headless: 'new', args: ['--allow-file-access-from-files', '--disable-checker-imaging', '--run-all-compositor-stages-before-draw', '--disable-partial-raster'] }); browsers.push(b); return b }
const shapes = [['tall', 1080, 1920], ['wide', 1920, 1080]]
try {
  fs.mkdirSync(OUT, { recursive: true })
  // Drop lands on 4.0 s; the track's own soft ending is joined on the beat at 26 s
  if (!sheet) ff(['-i', MUSIC, '-filter_complex', '[0]asplit[a][b];[a]atrim=12.51:38.53,asetpts=PTS-STARTPTS,afade=t=in:d=0.08[x];[b]atrim=128.51:130.6,asetpts=PTS-STARTPTS[y];[x][y]acrossfade=d=0.02,loudnorm=I=-14:TP=-1.5:LRA=11,afade=t=out:st=26.6:d=1.4', '-t', String(DUR), '-ar', '48000', `${tmp}/music.wav`])
  for (const [name, width, height] of shapes) fs.mkdirSync(`${tmp}/${name}`)
  const open = async (name, width, height) => {
    const [page] = await (await launch()).pages()
    await page.setViewport({ width, height })
    await page.goto(`file://${here}/motion.html#render-${name}`)
    await page.evaluate(() => window.ready)
    return page
  }
  const times = sheet ? Array.from({ length: 28 }, (_, i) => i + 0.45) : null
  const total = sheet ? times.length : DUR * FPS
  for (const [name, width, height] of shapes) {
    await Promise.all(Array.from({ length: WORKERS }, async (_, w) => {
      const page = await open(name, width, height)
      for (let f = w; f < total; f += WORKERS) {
        await page.evaluate((t) => window.seek(t), sheet ? times[f] : f / FPS)
        await page.screenshot({ type: 'jpeg', quality: 95, optimizeForSpeed: true, path: `${tmp}/${name}/${String(f).padStart(5, '0')}.jpg` })
      }
      await page.browser().close()
    }))
    if (sheet) ff(['-i', `${tmp}/${name}/%05d.jpg`, '-vf', name === 'tall' ? 'scale=210:-1,tile=9x4:padding=4' : 'scale=380:-1,tile=5x6:padding=4', '-frames:v', '1', path.join(process.env.SHEETS || OUT, `sheet-${name}.png`)])
  }
  if (!sheet) await Promise.all(shapes.map(([name]) => new Promise((res, rej) => {
    const p = spawn('ffmpeg', ['-y', '-v', 'error', '-framerate', String(FPS), '-i', `${tmp}/${name}/%05d.jpg`, '-i', `${tmp}/music.wav`, '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'medium', '-crf', '17', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-c:a', 'aac', '-b:a', '256k', '-movflags', '+faststart', '-t', String(DUR), `${OUT}/cbu-pcm-register-${name === 'tall' ? 'vertical' : 'landscape'}.mp4`], { stdio: 'inherit' })
    p.on('close', (c) => (c ? rej(new Error(`ffmpeg ${c}`)) : res()))
  })))
} finally {
  await Promise.all(browsers.map((b) => b.close().catch(() => {})))
  fs.rmSync(tmp, { recursive: true, force: true })
}
