#!/usr/bin/env node
/**
 * Writes supabase/provision.local.sql (git-ignored): one file to paste into
 * Supabase → SQL Editor → Run. It creates every dashboard login
 * (pre-confirmed, so they can sign in straight away) with its role, office and band.
 * Safe to run again: existing accounts get the passwords from credentials.local.json.
 *
 * With --new it also holds the whole database setup, for a brand-new empty project (run that once).
 * Without it, only migrations 006 to 013, for a project that is already set up.
 *
 * With --only <email> it writes supabase/<name>-login.local.sql instead: that one login and the
 * migration it needs, leaving every other account and password alone.
 *
 *   node scripts/admin/make-sql.mjs [--new] [--rotate] [--only email]
 */
import fs from 'node:fs'
import path from 'node:path'
import { root, withPasswords, writeHandover } from './accounts.mjs'

const lit = (v) => (v == null ? 'NULL' : `'${String(v).replace(/'/g, "''")}'`)
const accounts = withPasswords({ rotate: process.argv.includes('--rotate') })
const isNew = process.argv.includes('--new')
const only = process.argv.includes('--only') ? process.argv[process.argv.indexOf('--only') + 1] : null
const chosen = accounts.filter((a) => !only || a.email === only)
if (!chosen.length) throw new Error(`No login for ${only}`)
const migration = (only
  ? [chosen[0].office ? 'migrations/013_elder_office.sql' : 'migrations/012_music_committee.sql']
  : isNew
  ? ['setup.sql']
  : ['migrations/006_leadership_and_publicity.sql', 'migrations/007_member_directory.sql', 'migrations/008_merch_store.sql', 'migrations/009_api_access.sql', 'migrations/010_merch_calls.sql', 'migrations/011_member_photos.sql', 'migrations/012_music_committee.sql', 'migrations/013_elder_office.sql']
)
  .map((f) => fs.readFileSync(path.join(root, 'supabase', f), 'utf8'))
  .join('\n')

const userBlock = (a) => `
-- ${a.title}
DO $$
DECLARE uid uuid;
BEGIN
  SELECT id INTO uid FROM auth.users WHERE lower(email) = lower(${lit(a.email)});
  IF uid IS NULL THEN
    uid := gen_random_uuid();
    INSERT INTO auth.users (
      instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
      raw_app_meta_data, raw_user_meta_data, created_at, updated_at,
      confirmation_token, recovery_token, email_change_token_new, email_change
    ) VALUES (
      '00000000-0000-0000-0000-000000000000', uid, 'authenticated', 'authenticated', ${lit(a.email)},
      extensions.crypt(${lit(a.password)}, extensions.gen_salt('bf')), now(),
      '{"provider":"email","providers":["email"]}'::jsonb,
      jsonb_build_object('name', ${lit(a.name)}, 'full_name', ${lit(a.name)}),
      now(), now(), '', '', '', ''
    );
    INSERT INTO auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
    VALUES (
      gen_random_uuid(), uid, uid::text,
      jsonb_build_object('sub', uid::text, 'email', ${lit(a.email)}, 'email_verified', true),
      'email', now(), now(), now()
    );
  ELSE
    UPDATE auth.users
      SET encrypted_password = extensions.crypt(${lit(a.password)}, extensions.gen_salt('bf')),
          email_confirmed_at = coalesce(email_confirmed_at, now()), updated_at = now()
      WHERE id = uid;
  END IF;

  INSERT INTO public.users (id, email, name, role) VALUES (uid, ${lit(a.email)}, ${lit(a.name)}, 'student')
    ON CONFLICT (id) DO NOTHING;
  UPDATE public.users
    SET name = ${lit(a.name)}, role = ${a.office ? "'admin'" : "'student'"}, office = ${lit(a.office ?? null)}
    WHERE id = uid;
${
  a.band
    ? `  INSERT INTO public.band_admins (committee_id, user_id)
    SELECT c.id, uid FROM public.committees c
    WHERE c.slug = ${lit(a.band)}
      AND NOT EXISTS (SELECT 1 FROM public.band_admins ba WHERE ba.committee_id = c.id AND ba.user_id = uid);
`
    : ''
}END $$;
`

const sql = `-- CBU SDA PCM: dashboards, bands and logins (PRIVATE — contains passwords; do not commit or share)
-- Paste the whole file into Supabase → SQL Editor → New query → Run.${isNew ? ' For a new, empty project: run it once.' : ' Safe to run more than once.'}
-- Generated ${new Date().toISOString()} by scripts/admin/make-sql.mjs

-- ════════════════ 1. ${only ? 'Setup this login needs' : isNew ? 'Full database setup' : 'Migrations 006 to 013'} ════════════════
${migration}

-- ════════════════ 2. Dashboard logins ════════════════
${chosen.map(userBlock).join('')}
-- ════════════════ 3. Check ════════════════
SELECT u.email, u.role, u.office, string_agg(c.slug, ', ') AS runs
FROM public.users u
LEFT JOIN public.band_admins ba ON ba.user_id = u.id
LEFT JOIN public.committees c ON c.id = ba.committee_id
WHERE u.email LIKE ${lit(only ?? '%@cbupcm.online')}
GROUP BY 1, 2, 3
ORDER BY 1;
`

const out = path.join(root, only ? `supabase/${only.split('@')[0]}-login.local.sql` : 'supabase/provision.local.sql')
fs.writeFileSync(out, sql, { mode: 0o600 })
writeHandover(accounts)
console.log(`✓ Wrote ${path.relative(root, out)} and CREDENTIALS.local.md (${chosen.length} of ${accounts.length} logins in the SQL)`)
