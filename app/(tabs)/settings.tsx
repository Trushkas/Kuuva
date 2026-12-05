import { Platform, StyleSheet, Text, View } from 'react-native';
import { useEffect, useState } from 'react';
import { router } from 'expo-router';

import { AppCard } from '@/src/components/cards/AppCard';
import { Screen } from '@/src/components/layout/Screen';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { colors, spacing, typography } from '@/src/design-system/theme';
import { getConnectionState } from '@/src/state/healthConnectionStore';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { storyRepository } from '@/src/data/repositories/storyRepository';

export default function SettingsScreen() {
  const source = Platform.OS === 'ios' ? 'apple_health' : 'health_connect';
  const connection = getConnectionState(source);
  const [workoutCount, setWorkoutCount] = useState(0);
  const [storyCount, setStoryCount] = useState(0);
  const [calories, setCalories] = useState(0);
  useEffect(() => {
    Promise.all([workoutRepository.getWorkouts(), storyRepository.list()]).then(
      ([workouts, stories]) => {
        setWorkoutCount(workouts.length);
        setStoryCount(stories.length);
        setCalories(workouts.reduce((sum, workout) => sum + (workout.activeEnergyKcal ?? 0), 0));
      },
    );
  }, []);
  return (
    <Screen fixedHeader={<BrandHeader />}>
      <Text style={styles.eyebrow}>MOSTRA</Text>
      <Text style={styles.title}>Profile & settings</Text>
      <Text style={styles.subtitle}>Manage your sources, privacy and creative workspace.</Text>
      <View style={styles.list}>
        <AppCard>
          <Text style={styles.label}>My stats</Text>
          <View style={styles.statsRow}>
            <View>
              <Text style={styles.statValue}>{storyCount}</Text>
              <Text style={styles.statLabel}>Stories</Text>
            </View>
            <View>
              <Text style={styles.statValue}>{workoutCount}</Text>
              <Text style={styles.statLabel}>Workouts</Text>
            </View>
            <View>
              <Text style={styles.statValue}>{calories}</Text>
              <Text style={styles.statLabel}>Active kcal</Text>
            </View>
          </View>
        </AppCard>
        <AppCard>
          <Text style={styles.label}>Creative workspace</Text>
          <Text style={styles.value}>Local-first library</Text>
          <Text style={styles.detail}>
            Drafts, favorites and exported stories stay on this device.
          </Text>
        </AppCard>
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
          <Text style={styles.label}>Export settings</Text>
          <Text style={styles.value}>Standard quality</Text>
          <Text style={styles.detail}>
            Stories export locally as PNG images. Video export is available when enabled and
            device-validated.
          </Text>
        </AppCard>
        <AppCard>
          <Text style={styles.label}>Privacy</Text>
          <Text style={styles.value}>Local-first by default</Text>
          <Text style={styles.detail}>
            Mostra will request only the access needed for your selected source.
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
  statsRow: { flexDirection: 'row', justifyContent: 'space-between', marginTop: spacing.lg },
  statValue: { color: colors.ink, fontSize: typography.sectionTitle.fontSize, fontWeight: '800' },
  statLabel: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: 2 },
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
