import { router } from 'expo-router';
import * as WebBrowser from 'expo-web-browser';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, View } from 'react-native';

import { PcmShield } from '@/components/brand';
import { Button, Field, Notice, Screen, Txt } from '@/components/ui';
import { sendPasswordReset, signInWithEmail } from '@/lib/auth';
import { BRAND, WEB_URL } from '@/lib/brand';
import { errorMessage, isValidEmail } from '@/lib/format';
import { isSupabaseConfigured } from '@/lib/supabase';
import { colors, space } from '@/theme';

/** Members use the email and password they registered with; leaders and committee heads use the login issued to them */
type Mode = 'signin' | 'reset';

export default function LoginScreen() {
  const [mode, setMode] = useState<Mode>('signin');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const done = () => (router.canGoBack() ? router.back() : router.replace('/'));

  const submit = async () => {
    setError(null);
    setInfo(null);
    if (!isValidEmail(email)) return setError('Enter a valid email address.');
    if (mode !== 'reset' && password.length < 6) return setError('Password must be at least 6 characters.');
    setBusy(true);
    try {
      if (mode === 'signin') {
        await signInWithEmail(email, password);
        done();
      } else {
        await sendPasswordReset(email);
        setInfo('If that email has an account, a reset link is on its way.');
        setMode('signin');
      }
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <Screen contentContainerStyle={{ gap: space.lg, paddingTop: space.xl }}>
        <View style={{ alignItems: 'center', gap: space.md }}>
          <PcmShield height={84} />
          <Txt variant="h1" center>
            {BRAND.name}
          </Txt>
          <Txt color={colors.textMuted} center>
            Sign in to RSVP, join bands and track your requests.
          </Txt>
        </View>

        {!isSupabaseConfigured ? (
          <Notice>Sign-in is off until Supabase keys are added to .env (see README).</Notice>
        ) : null}
        {error ? <Notice tone="error">{error}</Notice> : null}
        {info ? <Notice tone="success">{info}</Notice> : null}

        <Field
          label="Email"
          value={email}
          onChangeText={setEmail}
          autoCapitalize="none"
          autoComplete="email"
          keyboardType="email-address"
          placeholder="you@example.com"
        />
        {mode !== 'reset' ? (
          <Field
            label="Password"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoComplete="current-password"
            placeholder="Your password"
          />
        ) : null}
        <Button label={mode === 'signin' ? 'Sign in' : 'Send reset link'} onPress={submit} loading={busy} />
        <View style={{ alignItems: 'center' }}>
          {mode === 'signin' ? (
            <Button label="Forgot password?" variant="ghost" small onPress={() => setMode('reset')} />
          ) : (
            <Button label="Back to sign in" variant="ghost" small onPress={() => setMode('signin')} />
          )}
        </View>

        <Txt variant="small" color={colors.textMuted} center>
          {WEB_URL
            ? 'New here? Register on our website, then sign in here with the same email and password.'
            : 'New here? Ask a PCM leader to register you, then sign in here.'}
        </Txt>
        {WEB_URL ? (
          <Button
            label="Create an account"
            variant="ghost"
            onPress={() => WebBrowser.openBrowserAsync(`${WEB_URL!.replace(/\/$/, '')}/register`)}
          />
        ) : null}
      </Screen>
    </KeyboardAvoidingView>
  );
}
