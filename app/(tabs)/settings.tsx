import { Platform, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/cards/AppCard';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function SettingsScreen() {
  return (
    <Screen>
      <Text style={styles.eyebrow}>KUUVA</Text>
      <Text style={styles.title}>Settings</Text>
      <Text style={styles.subtitle}>Simple controls for your creative workspace.</Text>
      <View style={styles.list}>
        <AppCard>
          <Text style={styles.label}>Workout sources</Text>
          <Text style={styles.value}>
            {Platform.OS === 'ios' ? 'Apple Health ready' : 'No source connected'}
          </Text>
          <Text style={styles.detail}>
            {Platform.OS === 'ios'
              ? 'Connect Apple Health from onboarding to import completed workouts locally.'
              : 'Health Connect integration is planned for the Android native phase.'}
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
});
