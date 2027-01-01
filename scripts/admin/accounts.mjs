/**
 * The PCM dashboard logins. One list drives provision.mjs (Management API) and
 * make-sql.mjs (paste-into-SQL-Editor), and the hand-over report.
 *
 * Passwords are generated once and kept in credentials.local.json (git-ignored), so every
 * output agrees. Pass --rotate to either script to issue new ones.
 */
import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'

export const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
const STORE = path.join(root, 'credentials.local.json')

/** office → admin with a named office; band → band_admins row; panel → where they work */
export const ACCOUNTS = [
  { email: 'elder.chola@cbupcm.online', name: 'Elder Chola', title: 'PCM Elder', office: 'elder', panel: '/admin', group: 'Leadership' },
  { email: 'developer@cbupcm.online', name: 'PCM Developer', title: 'Developer', office: 'developer', panel: '/admin', group: 'Leadership' },
  { email: 'chairperson@cbupcm.online', name: 'PCM Chairperson', title: 'PCM Chairperson', office: 'chairperson', panel: '/admin', group: 'Leadership' },
  { email: 'vice.chairperson@cbupcm.online', name: 'PCM Vice Chairperson', title: 'PCM Vice Chairperson', office: 'vice_chairperson', panel: '/admin', group: 'Leadership' },
  { email: 'publicity@cbupcm.online', name: 'Publicity Committee Head', title: 'Publicity Committee head', band: 'publicity-committee', panel: '/admin', group: 'Publicity Committee' },
  { email: 'studio@cbupcm.online', name: 'Publicity Studio', title: 'Studio (poster design)', band: 'publicity-committee', panel: '/studio', group: 'Publicity Committee' },
  { email: 'entrepreneurship@cbupcm.online', name: 'Entrepreneurship Committee Head', title: 'Entrepreneurship Committee head', band: 'entrepreneurship-committee', panel: '/band-admin/entrepreneurship-committee', group: 'Bands & committees' },
  { email: 'biblestudy@cbupcm.online', name: 'Bible Study Band Head', title: 'Bible Study Band head', band: 'bible-study-band', panel: '/band-admin/bible-study-band', group: 'Bands & committees' },
  { email: 'welfare@cbupcm.online', name: 'Welfare Band Head', title: 'Welfare Band head', band: 'welfare-band', panel: '/band-admin/welfare-band', group: 'Bands & committees' },
  { email: 'health@cbupcm.online', name: 'Health Band Head', title: 'Health Band head', band: 'health-band', panel: '/band-admin/health-band', group: 'Bands & committees' },
  { email: 'witnessing@cbupcm.online', name: 'Witnessing Band Head', title: 'Witnessing Band head', band: 'witnessing-band', panel: '/band-admin/witnessing-band', group: 'Bands & committees' },
  { email: 'stumm@cbupcm.online', name: 'Stu-MM Head', title: 'Stu-MM head', band: 'stu-mm', panel: '/band-admin/stu-mm', group: 'Bands & committees' },
  { email: 'creativity@cbupcm.online', name: 'Creativity & Arts Band Head', title: 'Creativity & Arts Band head', band: 'creativity-arts-band', panel: '/band-admin/creativity-arts-band', group: 'Bands & committees' },
  { email: 'education@cbupcm.online', name: 'Education Committee Head', title: 'Education Committee head', band: 'education-committee', panel: '/band-admin/education-committee', group: 'Bands & committees' },
  { email: 'catering@cbupcm.online', name: 'Catering Committee Head', title: 'Catering Committee head', band: 'catering-committee', panel: '/band-admin/catering-committee', group: 'Bands & committees' },
  { email: 'music@cbupcm.online', name: 'Music Committee Head', title: 'Music Committee head', band: 'music-committee', panel: '/band-admin/music-committee', group: 'Bands & committees' },
]

const WORDS = ['river', 'mango', 'sunny', 'happy', 'green', 'lemon', 'tiger', 'cloud', 'piano', 'honey', 'eagle', 'bread', 'smile', 'ocean', 'apple', 'zebra', 'light', 'stone', 'music', 'berry', 'maize', 'candle', 'garden', 'basket', 'orange', 'pencil', 'silver', 'window', 'planet', 'butter']

/** Easy to type: word-1234. Leadership accounts can read private requests, so they get two words. */
export function newPassword(office) {
  const word = () => WORDS[crypto.randomInt(WORDS.length)]
  return [word(), ...(office ? [word()] : []), crypto.randomInt(1000, 10000)].join('-')
}

/** Accounts with passwords, creating or rotating them as needed */
export function withPasswords({ rotate = false } = {}) {
  const saved = !rotate && fs.existsSync(STORE) ? JSON.parse(fs.readFileSync(STORE, 'utf8')) : {}
  const out = ACCOUNTS.map((a) => ({ ...a, password: saved[a.email] || newPassword(a.office) }))
  fs.writeFileSync(STORE, JSON.stringify(Object.fromEntries(out.map((a) => [a.email, a.password])), null, 2) + '\n', { mode: 0o600 })
  return out
}

/** CREDENTIALS.local.md hand-over table */
export function writeHandover(accounts, site = 'https://cbupcm.online') {
  const groups = [...new Set(accounts.map((a) => a.group))]
  const md = `# CBU SDA PCM — dashboard logins (PRIVATE — do not commit or share publicly)

Website: ${site}/login · Generated ${new Date().toISOString().slice(0, 10)} · Same logins work in the app.
These use \`@cbupcm.online\` addresses (not real inboxes), so "Forgot password?" emails won't arrive —
re-run the provisioning script with \`--rotate\` to issue new passwords, or swap in real emails.

${groups
  .map(
    (g) => `## ${g}

| Role | Email | Password | Dashboard |
|---|---|---|---|
${accounts
  .filter((a) => a.group === g)
  .map((a) => `| ${a.title} | \`${a.email}\` | \`${a.password}\` | ${site}${a.panel} |`)
  .join('\n')}
`
  )
  .join('\n')}`
  fs.writeFileSync(path.join(root, 'CREDENTIALS.local.md'), md, { mode: 0o600 })
}
