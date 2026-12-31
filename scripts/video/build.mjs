#!/usr/bin/env node
/**
 * CBU SDA PCM intro video: motion graphics + voice-over + calm original instrumental.
 *
 *   cd scripts/video && npm install        (once — fetches a bundled ffmpeg)
 *   node scripts/video/build.mjs           (from the repo root; macOS, needs Google Chrome)
 *
 * Options (environment variables):
 *   VOICE   macOS voice for the narration (default "Reed (English (US))").
 *           For a more natural deep voice, download "Evan (Enhanced)" or "Nathan (Enhanced)" in
 *           System Settings → Accessibility → Read & Speak → System voice → Manage Voices, then
 *           run with VOICE="Evan (Enhanced)".
 *   RATE    words per minute (default 158)
 *   PITCH   pitch factor applied to the voice, below 1 is deeper (default 0.92)
 *
 * Writes scripts/video/out/pcm-intro.mp4 (1920×1080, 30 fps, H.264 + AAC).
 */
import fs from 'node:fs'
import path from 'node:path'
import { execFileSync, spawn } from 'node:child_process'
import { createRequire } from 'node:module'

const here = path.dirname(new URL(import.meta.url).pathname)
const root = path.resolve(here, '../..')
const require = createRequire(path.join(root, 'package.json'))
const ffmpeg = createRequire(path.join(here, 'package.json'))('ffmpeg-static')
const puppeteer = require('puppeteer-core')
const OUT = path.join(here, 'out')
const CHROME = process.env.CHROME_PATH || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
const VOICE = process.env.VOICE || 'Reed (English (US))'
const RATE = process.env.RATE || '158'
const PITCH = Number(process.env.PITCH || 0.92)
const FPS = 30

/** Narration, one line per scene (spelled-out letters read naturally: "S D A", "R S V P") */
const SCENES = [
  { id: 'campus', line: 'On a busy campus, it’s easy to feel like just another face in the crowd.' },
  { id: 'belong', line: 'But there is a place where you belong.' },
  { id: 'logo', line: 'Welcome to C B U S D A P C M.' },
  { id: 'pillars', line: 'A home on campus for worship, Bible study, real friendship, and service — that carries Christ’s light beyond the classroom.' },
  { id: 'bands', line: 'Find your place in one of our ministry bands, and use your gifts to serve.' },
  { id: 'features', line: 'See what’s on this week. R S V P to events. Send a prayer request, named or anonymous. And reach out for confidential care.' },
  { id: 'one', line: 'It’s all in one place — on the website, and in the P C M app. One account for both.' },
  { id: 'outro', line: 'From The Copperbelt University S D A Public Campus Ministries. Find your place.' },
]

const run = (cmd, args) => execFileSync(cmd, args, { stdio: ['ignore', 'pipe', 'pipe'] })
const wavSeconds = (file) => {
  const buf = fs.readFileSync(file)
  const rate = buf.readUInt32LE(24)
  const channels = buf.readUInt16LE(22)
  const bits = buf.readUInt16LE(34)
  let off = 12
  while (off < buf.length) {
    const id = buf.toString('ascii', off, off + 4)
    const size = buf.readUInt32LE(off + 4)
    if (id === 'data') return size / (rate * channels * (bits / 8))
    off += 8 + size
  }
  throw new Error('no data chunk in ' + file)
}

async function main() {
  fs.mkdirSync(OUT, { recursive: true })

  // 1. Voice lines → durations → timeline
  console.log(`Voice: ${VOICE} · ${RATE} wpm · pitch ×${PITCH}`)
  let cursor = 1.2
  const timeline = {}
  const lines = []
  for (const [i, s] of SCENES.entries()) {
    const file = path.join(OUT, `vo-${i}.wav`)
    run('say', ['-v', VOICE, '-r', RATE, '--file-format=WAVE', '--data-format=LEI16@44100', '-o', file, s.line])
    // pitch change below also stretches time by 1/PITCH; atempo restores it, so durations hold
    const dur = wavSeconds(file)
    const lead = i === 0 ? 0 : 0.35
    const start = cursor + lead
    const minScene = s.id === 'logo' ? 3.4 : s.id === 'outro' ? 5.5 : 0
    const end = start + Math.max(dur + 0.9, minScene)
    timeline[s.id] = [cursor, end]
    lines.push({ file, start })
    cursor = end
  }
  const total = cursor + 1.5
  timeline.outro[1] = total + 1 // hold the last scene to the end
  console.log('Timeline:', Object.entries(timeline).map(([k, [a, b]]) => `${k} ${a.toFixed(1)}–${b.toFixed(1)}s`).join(' · '))
  console.log(`Length: ${total.toFixed(1)}s`)

  // 2. Music for the exact length
  const music = path.join(OUT, 'music.wav')
  run('python3', [path.join(here, 'music.py'), String(total), music])

  // 3. Voice track: place each line, deepen slightly, warm EQ; then duck the music under it
  const inputs = lines.flatMap((l) => ['-i', l.file])
  const placed = lines.map((l, i) => `[${i}:a]adelay=${Math.round(l.start * 1000)}|${Math.round(l.start * 1000)}[v${i}]`).join(';')
  const mixVoices = `${lines.map((_, i) => `[v${i}]`).join('')}amix=inputs=${lines.length}:normalize=0[vmix]`
  const deepen = `[vmix]asetrate=44100*${PITCH},aresample=44100,atempo=${(1 / PITCH).toFixed(4)},equalizer=f=140:t=q:w=1:g=3,acompressor=threshold=-18dB:ratio=3:attack=5:release=120,apad=whole_dur=${total.toFixed(2)},asplit=2[voice][key]`
  const duck = `[${lines.length}:a]volume=0.55[bed];[bed][key]sidechaincompress=threshold=0.03:ratio=6:attack=40:release=600[ducked];[ducked][voice]amix=inputs=2:normalize=0,alimiter=limit=0.9[out]`
  const audio = path.join(OUT, 'mix.wav')
  run(ffmpeg, ['-y', ...inputs, '-i', music, '-filter_complex', `${placed};${mixVoices};${deepen};${duck}`, '-map', '[out]', '-t', total.toFixed(2), '-ar', '44100', audio])

  // 4. Frames → H.264 (piped straight into ffmpeg)
  const mp4 = path.join(OUT, 'pcm-intro.mp4')
  const enc = spawn(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-f', 'image2pipe', '-c:v', 'mjpeg', '-i', '-', '-i', audio,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', '19', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', '-shortest', mp4], { stdio: ['pipe', 'inherit', 'inherit'] })
  const done = new Promise((res, rej) => enc.on('close', (c) => (c === 0 ? res() : rej(new Error('ffmpeg exited ' + c)))))

  const browser = await puppeteer.launch({ executablePath: CHROME, headless: 'new', args: ['--allow-file-access-from-files'] })
  const page = await browser.newPage()
  await page.setViewport({ width: 1920, height: 1080, deviceScaleFactor: 1 })
  await page.goto('file://' + path.join(here, 'scene.html'), { waitUntil: 'load' })
  await page.evaluate(() => document.fonts.ready)
  await new Promise((r) => setTimeout(r, 800)) // let background images decode
  const frames = Math.ceil(total * FPS)
  for (let f = 0; f < frames; f++) {
    await page.evaluate((t, S) => window.renderAt(t, S), f / FPS, timeline)
    const jpg = await page.screenshot({ type: 'jpeg', quality: 92 })
    if (!enc.stdin.write(jpg)) await new Promise((r) => enc.stdin.once('drain', r))
    if (f % (FPS * 5) === 0) process.stdout.write(`  frame ${f}/${frames}\r`)
  }
  enc.stdin.end()
  await browser.close()
  await done
  console.log(`\n✓ ${path.relative(root, mp4)} (${(fs.statSync(mp4).size / 1048576).toFixed(1)} MB)`)
}

main().catch((e) => {
  console.error(e.stderr?.toString() || e)
  process.exit(1)
})
