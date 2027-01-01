#!/usr/bin/env node
/**
 * Branded Supabase auth emails for CBU SDA PCM.
 *
 *   node scripts/admin/email-templates.mjs     writes supabase/email-templates/*.html (paste into
 *                                              Supabase → Authentication → Email Templates)
 * provision.mjs imports EMAILS and applies them through the Management API.
 *
 * Email-safe HTML: tables, inline styles, PNG images hosted on the website.
 */
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../..')
/** The website's public address: logos and links in every email use it. Change it here once cbupcm.online is live */
export const SITE = process.env.SITE_URL || 'https://pcm-pi.vercel.app'
const NAVY = '#0f2d6e'
const GOLD = '#d9a441'
const MINISTRY = 'The Copperbelt University SDA Public Campus Ministries'
const EMAIL = 'cbupcm@gmail.com'
const FONT = "font-family:-apple-system,'Segoe UI',Roboto,Helvetica,Arial,sans-serif"

/** Dark-mode and phone rules. Clients that drop <style> still get the full light design from inline styles */
const css = `
:root{color-scheme:light dark;supported-color-schemes:light dark}
@media (max-width:480px){.outer{padding:0!important}.card{border-radius:0!important}.pad{padding-left:24px!important;padding-right:24px!important}.title{font-size:28px!important}.btn,.btn a{display:block!important;text-align:center!important}.btn-table{width:100%!important}}
@media (prefers-color-scheme:dark){.page{background:#0b0f12!important}.card{background:#151c27!important}.title{color:#ffffff!important}.text{color:#d5dbe5!important}.muted{color:#a3adbd!important}.link{color:#a9c1f5!important}.foot{background:#10161f!important;border-color:#273142!important}.rule{border-color:#273142!important}}
`

const NEXT_STEPS = [
  ['Find a band', '/bands', 'and serve with people like you.'],
  ['See what’s on this week', '/#week', 'and just show up.'],
  ['Send a prayer request', '/prayer-request', 'and we’ll pray with you.'],
]

const nextSteps = () => `
  <tr><td class="pad" style="padding:0 40px 32px">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0">
      <tr><td class="rule text" style="border-top:1px solid #e4e7ec;padding:24px 0 6px;${FONT};font-size:16px;font-weight:700;color:#0b0f12">What’s next</td></tr>
${NEXT_STEPS.map(
  ([label, href, rest]) =>
    `      <tr><td class="text" style="padding:6px 0;${FONT};font-size:16px;line-height:1.5;color:#2b3340"><a class="link" href="${SITE}${href}" style="color:${NAVY};font-weight:700;text-decoration:underline">${label}</a> ${rest}</td></tr>`
).join('\n')}
    </table>
  </td></tr>`

const layout = ({ title, preview, body, button, steps = false, ignore }) => `<!doctype html>
<html lang="en" xmlns:o="urn:schemas-microsoft-com:office:office">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light dark">
<meta name="supported-color-schemes" content="light dark">
<title>${title}</title>
<style>${css}</style>
</head>
<body class="page" style="margin:0;padding:0;background:#f1f3f6;-webkit-text-size-adjust:100%">
<div style="display:none;max-height:0;overflow:hidden;opacity:0">${preview}</div>
<table role="presentation" class="page" width="100%" cellpadding="0" cellspacing="0" bgcolor="#f1f3f6" style="background:#f1f3f6">
<tr><td class="outer" align="center" style="padding:32px 12px">
<!--[if mso]><table role="presentation" width="600" cellpadding="0" cellspacing="0"><tr><td><![endif]-->
<table role="presentation" class="card" width="100%" cellpadding="0" cellspacing="0" bgcolor="#ffffff" style="max-width:600px;background:#ffffff;border-radius:20px;overflow:hidden">
  <tr><td class="pad" align="left" bgcolor="${NAVY}" style="background-color:${NAVY};background-image:linear-gradient(${NAVY},${NAVY});padding:32px 40px;border-bottom:4px solid ${GOLD}">
    <img src="${SITE}/email/cbu-pcm-white.png" width="200" height="48" alt="CBU SDA PCM" style="display:block;border:0;width:200px;height:auto;${FONT};font-size:24px;line-height:48px;font-weight:700;color:#ffffff">
  </td></tr>
  <tr><td class="pad" style="padding:40px 40px 8px">
    <h1 class="title" style="margin:0 0 14px;${FONT};font-size:32px;line-height:1.2;font-weight:700;letter-spacing:-0.5px;color:#0b0f12">${title}</h1>
    <p class="text" style="margin:0;${FONT};font-size:17px;line-height:1.6;color:#2b3340">${body}</p>
  </td></tr>
  <tr><td class="pad" style="padding:20px 40px 0">
    <table role="presentation" class="btn-table" cellpadding="0" cellspacing="0"><tr><td class="btn" bgcolor="${GOLD}" style="border-radius:999px;background:${GOLD}">
      <a href="{{ .ConfirmationURL }}" style="display:inline-block;padding:16px 32px;${FONT};font-size:17px;line-height:1.2;font-weight:700;color:#0b0f12;text-decoration:none;border-radius:999px">${button}</a>
    </td></tr></table>
  </td></tr>
  <tr><td class="pad" style="padding:22px 40px 32px">
    <p class="muted" style="margin:0;${FONT};font-size:14px;line-height:1.6;color:#5b6472">Button not working? Copy this link into your browser:<br>
    <a class="link" href="{{ .ConfirmationURL }}" style="color:${NAVY};word-break:break-all">{{ .ConfirmationURL }}</a></p>
  </td></tr>${steps ? nextSteps() : ''}
  <tr><td class="pad foot" bgcolor="#fafbfc" style="background:#fafbfc;border-top:1px solid #e4e7ec;padding:24px 40px 28px">
    <p class="muted" style="margin:0;${FONT};font-size:13px;line-height:1.7;color:#5b6472">${MINISTRY}<br>Kitwe, Zambia<br>
    <a class="link" href="mailto:${EMAIL}" style="color:${NAVY}">${EMAIL}</a></p>
    <p class="muted" style="margin:14px 0 0;${FONT};font-size:13px;line-height:1.6;color:#5b6472">${ignore}</p>
  </td></tr>
</table>
<!--[if mso]></td></tr></table><![endif]-->
</td></tr></table>
</body>
</html>
`

/** key matches Supabase's mailer_* config names */
export const EMAILS = [
  {
    key: 'confirmation',
    file: 'confirm-signup.html',
    subject: 'Welcome to CBU PCM: confirm your email',
    html: layout({
      title: 'Welcome to CBU PCM',
      preview: 'Confirm your email to join the family.',
      body: 'You’re one step away from joining the family.',
      button: 'Confirm my email',
      steps: true,
      ignore: 'If you didn’t sign up, ignore this email.',
    }),
  },
  {
    key: 'recovery',
    file: 'reset-password.html',
    subject: 'Reset your CBU PCM password',
    html: layout({
      title: 'Choose a new password',
      preview: 'Use this link to set a new password.',
      body: 'It happens to everyone. Use the button below to set a new one. The link works once and expires soon.',
      button: 'Reset my password',
      ignore: 'If you didn’t ask for this, ignore this email. Your password stays the same.',
    }),
  },
  {
    key: 'magic_link',
    file: 'magic-link.html',
    subject: 'Your CBU PCM sign-in link',
    html: layout({
      title: 'Welcome back',
      preview: 'Your sign-in link for CBU PCM.',
      body: 'Here’s your sign-in link. It works once and expires soon.',
      button: 'Sign me in',
      ignore: 'If you didn’t ask for this, ignore this email.',
    }),
  },
  {
    key: 'invite',
    file: 'invite.html',
    subject: 'You’re invited to CBU PCM',
    html: layout({
      title: 'You’re invited to CBU PCM',
      preview: 'There’s a place for you in the family.',
      body: 'A PCM leader has invited you to join the family. Accept to set up your account.',
      button: 'Accept my invitation',
      steps: true,
      ignore: 'If you weren’t expecting this, ignore this email.',
    }),
  },
  {
    key: 'email_change',
    file: 'change-email.html',
    subject: 'Confirm your new email for CBU PCM',
    html: layout({
      title: 'Confirm your new email',
      preview: 'One tap to finish changing your email.',
      body: 'Confirm this address to finish changing the email on your CBU PCM account.',
      button: 'Confirm my new email',
      ignore: 'If you didn’t ask for this, ignore this email.',
    }),
  },
]

/** Fields for PATCH /v1/projects/{ref}/config/auth */
export function authEmailConfig() {
  return Object.fromEntries(
    EMAILS.flatMap((e) => [
      [`mailer_subjects_${e.key}`, e.subject],
      [`mailer_templates_${e.key}_content`, e.html],
    ])
  )
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const dir = path.join(root, 'supabase/email-templates')
  fs.mkdirSync(dir, { recursive: true })
  for (const e of EMAILS) fs.writeFileSync(path.join(dir, e.file), e.html)
  fs.writeFileSync(
    path.join(dir, 'README.md'),
    `# Auth email templates

Branded emails for Supabase Auth. \`npm run provision\` applies them automatically. To set them by hand,
open **Supabase → Authentication → Email Templates** and paste each file with its subject:

| Template | Subject | File |
|---|---|---|
${EMAILS.map((e) => `| ${e.key.replace('_', ' ')} | ${e.subject} | \`${e.file}\` |`).join('\n')}

Generated by \`scripts/admin/email-templates.mjs\` — edit that, not these files.
`
  )
  console.log(`✓ Wrote ${EMAILS.length} templates to supabase/email-templates/`)
}
