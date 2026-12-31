import * as Linking from 'expo-linking';
import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { View } from 'react-native';

import { Button, EmptyState, Loading } from '@/components/ui';
import { completeAuthFromUrl, isPasswordReset } from '@/lib/auth';
import { errorMessage } from '@/lib/format';
import { colors } from '@/theme';

/** Deep-link landing for email confirmation and password-reset links (cbupcm://auth/callback?code=…) */
export default function AuthCallback() {
  const url = Linking.useLinkingURL();
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!url) return;
    completeAuthFromUrl(url)
      .then(() => {
        if (isPasswordReset(url)) router.replace('/new-password');
        else if (router.canDismiss()) router.dismissAll();
        else router.replace('/');
      })
      .catch((e) => setError(errorMessage(e)));
  }, [url]);

  return (
    <View style={{ flex: 1, justifyContent: 'center', backgroundColor: colors.light }}>
      {error ? (
        <EmptyState
          icon="alert-circle-outline"
          title="Sign-in didn't finish"
          body={error}
          action={<Button label="Try again" href="/login" />}
        />
      ) : (
        <Loading label="Signing you in…" />
      )}
    </View>
  );
}
