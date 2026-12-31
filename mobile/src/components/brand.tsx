import { Image } from 'expo-image';
import { StyleSheet, Text, View } from 'react-native';

import { BRAND } from '@/lib/brand';
import { colors } from '@/theme';

const PCM_SHIELD = require('@/assets/images/pcm-shield.png');
const PCM_RATIO = 295 / 363;

/** The PCM shield with the ministry's short name beside it */
export function PcmWordmark({ size = 20, tone = 'navy' }: { size?: number; tone?: 'navy' | 'white' }) {
  return (
    <View accessibilityRole="header" accessibilityLabel={BRAND.name} style={styles.row}>
      <PcmShield height={size * 1.8} />
      <Text style={[styles.name, { fontSize: size, color: tone === 'white' ? colors.white : colors.navy }]}>{BRAND.name}</Text>
    </View>
  );
}

/** The Copperbelt University SDA Public Campus Ministries shield */
export function PcmShield({ height = 40 }: { height?: number }) {
  return (
    <Image
      source={PCM_SHIELD}
      style={{ height, width: height * PCM_RATIO }}
      contentFit="contain"
      accessibilityLabel={BRAND.ministry}
    />
  );
}

/** Shield above "CBU SDA PCM", centred */
export function PcmEndorsement({ tone = 'navy', height = 44 }: { tone?: 'navy' | 'white'; height?: number }) {
  return (
    <View style={styles.endorse}>
      <PcmShield height={height} />
      <Text style={[styles.endorseName, { color: tone === 'white' ? colors.white : colors.navy }]}>{BRAND.ministryShort}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  name: { fontWeight: '800', letterSpacing: -0.3 },
  endorse: { alignItems: 'center', gap: 8 },
  endorseName: { fontSize: 14, fontWeight: '700', letterSpacing: 1.2, textAlign: 'center' },
});
