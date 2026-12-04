import { Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { AppCard } from '@/src/components/cards/AppCard';
import { Screen } from '@/src/components/layout/Screen';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { colors, spacing, typography } from '@/src/design-system/theme';
import { getConnectionState } from '@/src/state/healthConnectionStore';

export default function SettingsScreen() {
  const source = Platform.OS === 'ios' ? 'apple_health' : 'health_connect';
  const connection = getConnectionState(source);
  return (
    <Screen>
      <BrandHeader />
      <Text style={styles.eyebrow}>KUUVA</Text>
      <Text style={styles.title}>Profile & settings</Text>
      <Text style={styles.subtitle}>Manage your sources, privacy and creative workspace.</Text>
      <View style={styles.list}>
        <AppCard>
          <Text style={styles.label}>Workout sources</Text>
          <Text style={styles.value}>
            {Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect'}
          </Text>
          <Text style={styles.detail}>
            {Platform.OS === 'ios'
              ? 'Read completed workouts locally from Apple Health.'
              : 'Read completed workouts locally from Health Connect.'}
          </Text>
          <Text style={styles.syncStatus}>
            Sync status: {connection.syncStatus}
            {connection.lastSuccessfulSyncAt
              ? ` · Last sync ${new Date(connection.lastSuccessfulSyncAt).toLocaleString()}`
              : ''}
          </Text>
          <Text onPress={() => router.push('/(onboarding)/connect-source')} style={styles.action}>
            Review connection
          </Text>
        </AppCard>
        <AppCard>
          <Text style={styles.label}>Privacy</Text>
          <Text style={styles.value}>Local-first by default</Text>
          <Text style={styles.detail}>
            KUUVA will request only the access needed for your selected source.
          </Text>
        </AppCard>
        <AppCard>
          <Text style={styles.label}>Build</Text>
          <Text style={styles.value}>Foundation 0.1.0</Text>
          <Text style={styles.detail}>Phase 1 shared application foundation.</Text>
        </AppCard>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 24,
    marginTop: spacing.sm,
  },
  list: { gap: spacing.md, marginTop: spacing.xl },
  label: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
  },
  value: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  detail: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  syncStatus: {
    color: colors.subtle,
    fontSize: typography.caption.fontSize,
    marginTop: spacing.sm,
  },
  action: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    marginTop: spacing.md,
  },
});
