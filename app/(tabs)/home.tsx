import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { AppCard } from '@/src/components/cards/AppCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { StatSummaryCard } from '@/src/components/cards/StatSummaryCard';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { getHomeSummary, type HomeSummary } from '@/src/data/homeDataProvider';
import { colors, spacing, typography } from '@/src/design-system/theme';
import { formatDistance, formatDuration, formatEnergy } from '@/src/utils/workoutFormat';
import { WorkoutRow } from '@/src/features/workouts/WorkoutRow';

type HomeState =
  { status: 'loading' } | { status: 'ready'; data: HomeSummary } | { status: 'error' };

export default function HomeScreen() {
  const [state, setState] = useState<HomeState>({ status: 'loading' });
  const load = () => {
    setState({ status: 'loading' });
    getHomeSummary()
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error' }));
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <Screen fixedHeader={<BrandHeader onProfile={() => router.push('/(tabs)/settings')} />}>
      <View style={styles.header}>
        <Text style={styles.title}>Your fitness stories</Text>
        <Text style={styles.subtitle}>Turn your workouts into something worth sharing.</Text>
      </View>
      {state.status === 'loading' && <LoadingState label="Preparing your workspace" />}
      {state.status === 'error' && <ErrorState onRetry={load} />}
      {state.status === 'ready' && (
        <View style={styles.content}>
          <StatSummaryCard
            calories={
              state.data.totalCalories === null ? '—' : formatEnergy(state.data.totalCalories)
            }
            distance={formatDistance(state.data.totalDistanceMeters)}
            duration={formatDuration(state.data.totalDurationSeconds)}
            workoutCount={String(state.data.recentItemCount)}
          />
          {state.data.workouts.length > 0 && (
            <View>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Recent activities</Text>
                <Text onPress={() => router.push('/(tabs)/workouts')} style={styles.seeAll}>
                  See all
                </Text>
              </View>
              <View style={styles.recentList}>
                {state.data.workouts.map((workout) => (
                  <WorkoutRow
                    key={workout.id}
                    onPress={() =>
                      router.replace({
                        pathname: '/(tabs)/workout/[id]',
                        params: { id: workout.id, origin: 'home' },
                      })
                    }
                    workout={workout}
                  />
                ))}
              </View>
            </View>
          )}
          <AppCard style={styles.connectionCard}>
            <Text style={styles.cardEyebrow}>CREATE A FITNESS STORY</Text>
            <Text style={styles.cardTitle}>
              Pick a workout, choose a style and share your progress.
            </Text>
            <Text style={styles.cardBody}>
              Connect a workout source when you’re ready. Imported activities will appear here for
              you to style and share.
            </Text>
            <PrimaryButton
              label="Create story"
              onPress={() => router.push('/(tabs)/workouts')}
              style={styles.cardButton}
            />
          </AppCard>
          {state.data.workouts.length === 0 && (
            <EmptyState
              title="No workouts yet"
              body="Once a workout is imported, this space will become your fast path to a finished fitness story."
              icon="sparkles-outline"
            />
          )}
          {state.data.sampleMode && (
            <AppCard style={styles.sampleCard}>
              <View style={styles.sampleHeader}>
                <Text style={styles.cardEyebrow}>DEVELOPMENT PREVIEW</Text>
                <Text style={styles.samplePill}>SAMPLE</Text>
              </View>
              <Text style={styles.sampleTitle}>A calm place for your best work.</Text>
              <Text style={styles.sampleBody}>
                {state.data.recentItemCount} sample activity preview is available for later phases.
              </Text>
            </AppCard>
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: { marginBottom: spacing.lg, marginTop: spacing.xl },
  title: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  content: { gap: spacing.lg },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.sm,
  },
  sectionTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
  },
  seeAll: { color: colors.primary, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  recentList: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    overflow: 'hidden',
  },
  connectionCard: { backgroundColor: colors.ink, overflow: 'hidden' },
  cardEyebrow: {
    color: colors.warm,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  cardTitle: {
    color: colors.white,
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 31,
    marginTop: spacing.sm,
  },
  cardBody: {
    color: colors.cardText,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  cardButton: { marginTop: spacing.lg },
  sampleCard: { backgroundColor: colors.surfaceTint },
  sampleHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  samplePill: {
    backgroundColor: colors.lilac,
    borderRadius: 8,
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sampleTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  sampleBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
