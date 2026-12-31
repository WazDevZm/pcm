import * as Linking from 'expo-linking';

import { isSupabaseConfigured, supabase } from '@/lib/supabase';

/**
 * Email links come back to the auth/callback deep link.
 * Expo Go: exp://<host>/--/auth/callback · builds: cbupcm://auth/callback
 * Both must be listed under Supabase → Authentication → URL Configuration → Redirect URLs.
 */

const exchanged = new Set<string>();

/** Exchange a PKCE ?code= from a redirect URL for a session (idempotent per code) */
export async function completeAuthFromUrl(url: string) {
  const { queryParams } = Linking.parse(url);
  const errorDescription = queryParams?.error_description ?? queryParams?.error;
  if (errorDescription) throw new Error(String(errorDescription));

  const code = queryParams?.code;
  if (typeof code !== 'string' || exchanged.has(code)) return;
  exchanged.add(code);

  const { error } = await supabase.auth.exchangeCodeForSession(code);
  if (error) throw new Error(error.message);
}

export async function signInWithEmail(email: string, password: string) {
  if (!isSupabaseConfigured) throw new Error('Sign-in needs Supabase configured in .env.');
  // Pasted logins often carry a stray space or line break at the ends (same rule as the website)
  const { error } = await supabase.auth.signInWithPassword({ email: email.trim().toLowerCase(), password: password.trim() });
  if (error) throw new Error(error.message);
}

export async function sendPasswordReset(email: string) {
  if (!isSupabaseConfigured) throw new Error('Password reset needs Supabase configured in .env.');
  // reset=1 tells the callback screen to ask for a new password
  const redirectTo = Linking.createURL('auth/callback', { queryParams: { reset: '1' } });
  const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo });
  if (error) throw new Error(error.message);
}

export const isPasswordReset = (url: string) => Linking.parse(url).queryParams?.reset === '1';

export async function updatePassword(password: string) {
  const { error } = await supabase.auth.updateUser({ password });
  if (error) throw new Error(error.message);
}

export async function signOut() {
  await supabase.auth.signOut();
}
