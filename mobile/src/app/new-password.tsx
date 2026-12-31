import { router } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform } from 'react-native';

import { AuthGate } from '@/components/AuthGate';
import { Button, Field, Notice, Screen, SuccessPanel, Txt } from '@/components/ui';
import { updatePassword } from '@/lib/auth';
import { errorMessage } from '@/lib/format';
import { colors, space } from '@/theme';

/** Opened from the reset-password email, once its link has signed the person in */
export default function NewPasswordScreen() {
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const submit = async () => {
    setError(null);
    // Sign-in trims both ends, so save it the same way
    const next = password.trim();
    if (next.length < 6) return setError('Your new password must be at least 6 characters.');
    if (next !== confirm.trim()) return setError('The passwords do not match.');
    setBusy(true);
    try {
      await updatePassword(next);
      setDone(true);
    } catch (e) {
      setError(errorMessage(e));
    } finally {
      setBusy(false);
    }
  };

  return (
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <AuthGate reason="Open the link in your reset email to choose a new password.">
        <Screen contentContainerStyle={{ gap: space.lg }}>
          {done ? (
            <SuccessPanel title="Password changed" body="Use your new password next time you sign in, here and on the website.">
              <Button label="Continue" onPress={() => router.replace('/')} />
            </SuccessPanel>
          ) : (
            <>
              <Txt color={colors.textMuted}>Choose a new password for your account.</Txt>
              {error ? <Notice tone="error">{error}</Notice> : null}
              <Field label="New password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="new-password" />
              <Field label="Repeat new password" value={confirm} onChangeText={setConfirm} secureTextEntry autoComplete="new-password" />
              <Button label="Save password" onPress={submit} loading={busy} />
            </>
          )}
        </Screen>
      </AuthGate>
    </KeyboardAvoidingView>
  );
}
