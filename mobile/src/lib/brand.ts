/** CBU SDA PCM — single source of truth for brand copy */
export const BRAND = {
  name: 'CBU SDA PCM',
  tagline: 'A place to belong',
  description:
    'The Copperbelt University SDA Public Campus Ministries (CBU SDA PCM): worship, Bible study, fellowship and service for every student.',
  /** Parent organisation — shown with the PCM shield (assets/images/pcm-shield.png) */
  ministry: 'The Copperbelt University SDA Public Campus Ministries',
  /** Short form for anything people see — the full name is too long next to other text */
  ministryShort: 'CBU SDA PCM',
  location: 'Copperbelt University · Kitwe, Zambia',
  email: 'cbupcm@gmail.com',
} as const;

/** The website shares this app's Supabase backend; unset until it's deployed */
const webUrl = process.env.EXPO_PUBLIC_WEB_URL ?? '';
export const WEB_URL = webUrl && !webUrl.includes('your-site') ? webUrl : null;
