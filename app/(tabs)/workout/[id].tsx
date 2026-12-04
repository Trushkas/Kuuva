import { useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/cards/AppCard';
import { RoutePreview } from '@/src/components/cards/RoutePreview';
import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { Workout } from '@/src/domain/models/workout';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { colors, spacing, typography } from '@/src/design-system/theme';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatEnergy,
  formatHeartRate,
  formatPace,
  formatSpeed,
  formatWorkoutDate,
  formatWorkoutTime,
} from '@/src/utils/workoutFormat';

export default function WorkoutDetailScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [workout, setWorkout] = useState<Workout | null>(null);
  useEffect(() => {
    if (!id) {
      setState('missing');
      return;
    }
    workoutRepository
      .getWorkoutById(id)
      .then((result) => {
        setWorkout(result);
        setState(result ? 'ready' : 'missing');
      })
      .catch(() => setState('error'));
  }, [id]);

  if (state === 'loading')
    return (
      <Screen>
        <LoadingState label="Loading workout" />
      </Screen>
    );
  if (state === 'error')
    return (
      <Screen>
        <ErrorState onRetry={() => setState('loading')} />
      </Screen>
    );
  if (state === 'missing' || !workout)
    return (
      <Screen>
        <AppHeader title="Workout" onBack={() => router.back()} />
        <EmptyState
          title="Workout not found"
          body="This workout is no longer available in the sample library."
          icon="search-outline"
        />
      </Screen>
    );
  const metadata = activityMetadata[workout.activityType];
  const metrics = [
    workout.distanceMeters !== undefined && workout.distanceMeters !== null
      ? ['Distance', formatDistance(workout.distanceMeters)]
      : null,
    ['Duration', formatDuration(workout.durationSeconds)],
    workout.averagePaceSecondsPerKm ? ['Pace', formatPace(workout.averagePaceSecondsPerKm)] : null,
    workout.averageSpeedMetersPerSecond
      ? ['Avg speed', formatSpeed(workout.averageSpeedMetersPerSecond)]
      : null,
    workout.averageHeartRateBpm !== undefined && workout.averageHeartRateBpm !== null
      ? ['Avg heart rate', formatHeartRate(workout.averageHeartRateBpm)]
      : null,
    workout.maxHeartRateBpm !== undefined && workout.maxHeartRateBpm !== null
      ? ['Max heart rate', formatHeartRate(workout.maxHeartRateBpm)]
      : null,
    workout.elevationGainMeters !== undefined && workout.elevationGainMeters !== null
      ? ['Elevation gain', formatElevation(workout.elevationGainMeters)]
      : null,
    workout.activeEnergyKcal !== undefined && workout.activeEnergyKcal !== null
      ? ['Active energy', formatEnergy(workout.activeEnergyKcal)]
      : null,
  ].filter((metric): metric is [string, string] => metric !== null);
  return (
    <Screen>
      <AppHeader title="Workout details" onBack={() => router.back()} />
      <View style={styles.hero}>
        <View style={styles.icon}>
          <Ionicons
            color={colors.primary}
            name={metadata.icon as keyof typeof Ionicons.glyphMap}
            size={28}
          />
        </View>
        <Text style={styles.title}>{workout.title}</Text>
        <Text style={styles.type}>
          {metadata.label} · {formatWorkoutDate(workout.startDate)} at{' '}
          {formatWorkoutTime(workout.startDate)}
        </Text>
      </View>
      <AppCard style={styles.primaryCard}>
        <Text style={styles.primaryLabel}>READY TO CREATE</Text>
        <Text style={styles.primaryValue}>
          {workout.distanceMeters
            ? formatDistance(workout.distanceMeters)
            : formatDuration(workout.durationSeconds)}
        </Text>
        <Text style={styles.primaryMeta}>
          {workout.distanceMeters ? formatDuration(workout.durationSeconds) : 'Workout duration'}
        </Text>
      </AppCard>
      <View style={styles.grid}>
        {metrics.map(([label, value]) => (
          <AppCard key={label} style={styles.metricCard}>
            <Text style={styles.metricLabel}>{label}</Text>
            <Text style={styles.metricValue}>{value}</Text>
          </AppCard>
        ))}
      </View>
      <View style={styles.route}>
        <Ionicons color={colors.primary} name="map-outline" size={20} />
        <View style={styles.routeCopy}>
          <Text style={styles.routeTitle}>
            {workout.route?.points?.length ? 'Route data available' : 'No route data available'}
          </Text>
          <Text style={styles.routeBody}>
            {workout.route?.points?.length
              ? 'Imported from Apple Health via HealthKit.'
              : 'This source provided workout metrics but no GPS route. KUUVA will not invent a map.'}
          </Text>
        </View>
      </View>
      {workout.route?.points?.length ? (
        <RoutePreview points={workout.route.points} pointCount={workout.route.pointCount} />
      ) : null}
      <PrimaryButton
        label="Create Story"
        onPress={() =>
          router.push({ pathname: '/(tabs)/templates', params: { workoutId: workout.id } })
        }
        style={styles.createButton}
      />
      <Text style={styles.source}>Source · {workout.source}</Text>
    </Screen>
  );
}

const styles = StyleSheet.create({
  hero: { alignItems: 'center', paddingVertical: spacing.xl },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    width: 56,
  },
  title: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.md,
    textAlign: 'center',
  },
  type: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
  primaryCard: { backgroundColor: colors.ink, marginBottom: spacing.md },
  primaryLabel: {
    color: colors.warm,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  primaryValue: { color: colors.white, fontSize: 34, fontWeight: '800', marginTop: spacing.sm },
  primaryMeta: {
    color: colors.cardText,
    fontSize: typography.secondary.fontSize,
    marginTop: spacing.xs,
  },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metricCard: { flexBasis: '47%', flexGrow: 1, minWidth: '45%', padding: spacing.md },
  metricLabel: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '600' },
  metricValue: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  route: {
    alignItems: 'center',
    backgroundColor: colors.surfaceTint,
    borderRadius: 16,
    flexDirection: 'row',
    gap: spacing.md,
    marginTop: spacing.lg,
    padding: spacing.md,
  },
  routeCopy: { flex: 1 },
  routeTitle: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '700' },
  routeBody: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: 3 },
  createButton: { marginTop: spacing.lg },
  source: {
    color: colors.subtle,
    fontSize: typography.caption.fontSize,
    marginTop: spacing.lg,
    textAlign: 'center',
  },
});
