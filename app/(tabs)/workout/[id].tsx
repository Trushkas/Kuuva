import { useCallback, useEffect, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useLocalSearchParams } from 'expo-router';
import { usePreventRemove } from '@react-navigation/native';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { NativeRouteMap } from '@/src/components/cards/NativeRouteMap';
import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { Workout } from '@/src/domain/models/workout';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import {
  formatDistance,
  formatDuration,
  formatEnergy,
  formatHeartRate,
  formatPace,
  formatWorkoutTime,
  getWorkoutDisplayTitle,
} from '@/src/utils/workoutFormat';

export default function WorkoutDetailScreen() {
  const { id, origin } = useLocalSearchParams<{ id: string; origin?: 'home' | 'workouts' }>();
  const [state, setState] = useState<'loading' | 'ready' | 'missing' | 'error'>('loading');
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [showAllSplits, setShowAllSplits] = useState(false);
  const goBackToOrigin = useCallback(() => {
    router.replace(origin === 'home' ? '/(tabs)/home' : '/(tabs)/workouts');
  }, [origin]);
  usePreventRemove(Boolean(id), () => {
    goBackToOrigin();
  });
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
        <EmptyState
          title="Workout not found"
          body="This workout is no longer available."
          icon="search-outline"
        />
      </Screen>
    );

  const metadata = activityMetadata[workout.activityType];
  const pace =
    workout.averagePaceSecondsPerKm ??
    (workout.distanceMeters ? workout.durationSeconds / (workout.distanceMeters / 1000) : null);
  const headlineMetrics = [
    {
      icon: 'navigate-outline' as const,
      value: workout.distanceMeters != null ? formatDistance(workout.distanceMeters) : '—',
      label: 'Distance',
    },
    {
      icon: 'timer-outline' as const,
      value: formatDuration(workout.durationSeconds),
      label: 'Duration',
    },
    {
      icon: 'flame-outline' as const,
      value: workout.activeEnergyKcal != null ? formatEnergy(workout.activeEnergyKcal) : '—',
      label: 'Calories',
    },
    {
      icon: 'heart-outline' as const,
      value:
        workout.averageHeartRateBpm != null ? formatHeartRate(workout.averageHeartRateBpm) : '—',
      label: 'Avg. Heart Rate',
    },
  ];
  const splitCount = Math.min(
    showAllSplits ? 20 : 5,
    Math.max(1, Math.floor((workout.distanceMeters ?? 0) / 1000)),
  );
  const splitPace = pace ? formatPace(pace) : '—';
  const chartBars = [0.32, 0.48, 0.4, 0.62, 0.55, 0.72, 0.64, 0.82, 0.7, 0.9];
  const distance = workout.distanceMeters != null ? formatDistance(workout.distanceMeters) : '—';
  const detailDate = new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date(workout.startDate));

  return (
    <Screen
      contentContainerStyle={styles.screen}
      fixedHeader={
        <View style={styles.header}>
          <Pressable
            accessibilityLabel="Go back"
            accessibilityRole="button"
            hitSlop={12}
            onPress={goBackToOrigin}
            style={styles.headerButton}
          >
            <Ionicons color={colors.ink} name="chevron-back" size={28} />
          </Pressable>
          <Text style={styles.headerTitle}>Workout Details</Text>
          <Pressable
            accessibilityLabel="Workout options"
            accessibilityRole="button"
            hitSlop={12}
            style={styles.headerButton}
          >
            <Ionicons color={colors.ink} name="ellipsis-horizontal" size={24} />
          </Pressable>
        </View>
      }
      fixedFooter={
        <PrimaryButton
          label="Create Story   →"
          onPress={() =>
            router.push({
              pathname: '/(tabs)/workout/templates',
              params: { workoutId: workout.id, origin },
            })
          }
          style={styles.createButton}
        />
      }
    >
      <View style={styles.hero}>
        <View style={styles.heroWaveOne} />
        <View style={styles.heroWaveTwo} />
        <View style={styles.heroContent}>
          <View style={styles.activityIcon}>
            <Ionicons
              color={colors.white}
              name={metadata.icon as keyof typeof Ionicons.glyphMap}
              size={30}
            />
          </View>
          <Text style={styles.heroTitle}>{getWorkoutDisplayTitle(workout)}</Text>
          <Text style={styles.heroDate}>
            {detailDate}, {formatWorkoutTime(workout.startDate)}
          </Text>
        </View>
      </View>

      <View style={styles.contentCard}>
        <View style={styles.headlineRow}>
          <View style={styles.distanceHeadline}>
            <Text style={styles.distanceValue}>{distance.replace(' km', '')}</Text>
            {distance.includes(' km') ? <Text style={styles.distanceUnit}>km</Text> : null}
          </View>
          <View style={styles.pacePill}>
            <Ionicons color={colors.primary} name="stopwatch-outline" size={23} />
            <Text style={styles.pacePillText}>{formatDuration(workout.durationSeconds)}</Text>
            <Text style={styles.paceBullet}>•</Text>
            <Text style={styles.pacePillText}>{splitPace}</Text>
          </View>
        </View>
        <View style={styles.metricStrip}>
          {headlineMetrics.map((metric, index) => (
            <View
              key={metric.label}
              style={[styles.headlineMetric, index > 0 && styles.metricDivider]}
            >
              <Ionicons color={colors.primary} name={metric.icon} size={26} />
              <Text style={styles.headlineValue}>{metric.value}</Text>
              <Text style={styles.headlineLabel}>{metric.label}</Text>
            </View>
          ))}
        </View>

        {workout.route?.points?.length ? (
          <NativeRouteMap points={workout.route.points} />
        ) : (
          <View style={styles.noMap}>
            <Ionicons color={colors.subtle} name="map-outline" size={26} />
            <Text style={styles.noMapText}>No route data available for this workout</Text>
          </View>
        )}

        <View style={styles.sectionHeader}>
          <Text style={styles.sectionTitle}>Splits</Text>
          <Pressable accessibilityRole="button" onPress={() => setShowAllSplits((value) => !value)}>
            <Text style={styles.seeAll}>
              {showAllSplits ? 'Show Less' : 'See All'}{' '}
              <Ionicons
                color={colors.primary}
                name={showAllSplits ? 'arrow-up' : 'arrow-forward'}
                size={16}
              />
            </Text>
          </Pressable>
        </View>
        <View style={styles.splits}>
          {Array.from({ length: splitCount }, (_, index) => (
            <View key={index} style={[styles.split, index === 0 && styles.splitActive]}>
              <Text style={[styles.splitTitle, index === 0 && styles.splitActiveText]}>
                {index + 1} km
              </Text>
              <Text style={[styles.splitValue, index === 0 && styles.splitActiveText]}>
                {splitPace}
              </Text>
            </View>
          ))}
        </View>

        <View style={styles.divider} />
        <Text style={styles.sectionTitle}>Heart Rate</Text>
        <View style={styles.heartRow}>
          <View style={styles.heartStats}>
            <Text style={styles.heartValue}>
              {workout.averageHeartRateBpm != null
                ? formatHeartRate(workout.averageHeartRateBpm)
                : '—'}
            </Text>
            <Text style={styles.heartLabel}>Avg.</Text>
          </View>
          <View style={styles.heartStats}>
            <Text style={styles.heartValue}>
              {workout.maxHeartRateBpm != null ? formatHeartRate(workout.maxHeartRateBpm) : '—'}
            </Text>
            <Text style={styles.heartLabel}>Max.</Text>
          </View>
          <View style={styles.chart}>
            {chartBars.map((height, index) => (
              <View key={index} style={[styles.bar, { height: `${height * 100}%` }]} />
            ))}
          </View>
        </View>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  screen: { paddingHorizontal: 0 },
  header: {
    alignItems: 'center',
    backgroundColor: colors.background,
    flexDirection: 'row',
    height: 68,
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
  },
  headerButton: { alignItems: 'center', height: 44, justifyContent: 'center', width: 44 },
  headerTitle: { color: colors.ink, fontSize: 21, fontWeight: '800' },
  hero: {
    backgroundColor: colors.background,
    height: 222,
    overflow: 'hidden',
    position: 'relative',
  },
  heroWaveOne: {
    backgroundColor: '#E9D9FF',
    borderRadius: 120,
    height: 150,
    opacity: 0.8,
    position: 'absolute',
    right: -55,
    top: 22,
    transform: [{ rotate: '-18deg' }],
    width: 330,
  },
  heroWaveTwo: {
    backgroundColor: '#C29CFF',
    borderRadius: 120,
    height: 82,
    opacity: 0.5,
    position: 'absolute',
    right: -35,
    top: 75,
    transform: [{ rotate: '-18deg' }],
    width: 300,
  },
  heroContent: { bottom: 18, left: spacing.lg, position: 'absolute', right: spacing.lg },
  activityIcon: {
    alignItems: 'center',
    backgroundColor: '#F0E5FF',
    borderRadius: radii.md,
    height: 58,
    justifyContent: 'center',
    width: 58,
  },
  heroTitle: { color: colors.ink, fontSize: 34, fontWeight: '900', marginTop: spacing.sm },
  heroDate: { color: colors.muted, fontSize: typography.body.fontSize, marginTop: 3 },
  contentCard: {
    backgroundColor: colors.background,
    paddingHorizontal: spacing.md,
  },
  headlineRow: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  distanceHeadline: { alignItems: 'baseline', flexDirection: 'row', flexShrink: 1 },
  distanceValue: {
    color: colors.primaryDark,
    fontSize: 48,
    fontWeight: '900',
    letterSpacing: -1.5,
  },
  distanceUnit: { color: colors.ink, fontSize: 26, fontWeight: '800', marginLeft: 4 },
  pacePill: {
    alignItems: 'center',
    borderColor: '#DCCBFF',
    borderRadius: radii.pill,
    borderWidth: 1,
    flexDirection: 'row',
    gap: 7,
    paddingHorizontal: spacing.sm,
    paddingVertical: 9,
  },
  pacePillText: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  paceBullet: { color: colors.ink, fontSize: 17, fontWeight: '800' },
  metricStrip: {
    backgroundColor: colors.background,
    borderColor: '#E5D9F7',
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: spacing.lg,
    paddingVertical: spacing.md,
  },
  headlineMetric: { alignItems: 'center', flex: 1, paddingHorizontal: 3 },
  metricDivider: { borderLeftColor: colors.border, borderLeftWidth: 1 },
  headlineValue: {
    color: colors.ink,
    fontSize: 16,
    fontWeight: '900',
    marginTop: 7,
    textAlign: 'center',
  },
  headlineLabel: { color: colors.muted, fontSize: 11, marginTop: 3, textAlign: 'center' },
  noMap: {
    alignItems: 'center',
    backgroundColor: colors.surfaceTint,
    borderRadius: 18,
    gap: spacing.xs,
    justifyContent: 'center',
    marginTop: spacing.md,
    minHeight: 150,
    padding: spacing.md,
  },
  noMapText: { color: colors.muted, fontSize: typography.caption.fontSize },
  sectionHeader: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.lg,
  },
  sectionTitle: { color: colors.ink, fontSize: 22, fontWeight: '900' },
  seeAll: { color: colors.primary, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  splits: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.sm },
  split: {
    alignItems: 'center',
    backgroundColor: colors.surfaceTint,
    borderColor: colors.border,
    borderRadius: 15,
    borderWidth: 1,
    flex: 1,
    paddingVertical: spacing.sm,
  },
  splitActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  splitTitle: { color: colors.ink, fontSize: 12, fontWeight: '800' },
  splitValue: { color: colors.ink, fontSize: 14, marginTop: 3 },
  splitActiveText: { color: colors.white },
  divider: { backgroundColor: colors.border, height: 1, marginVertical: spacing.lg },
  heartRow: { alignItems: 'center', flexDirection: 'row', marginTop: spacing.md },
  heartStats: {
    borderRightColor: colors.border,
    borderRightWidth: 1,
    marginRight: spacing.md,
    minWidth: 92,
    paddingRight: spacing.sm,
  },
  heartValue: { color: colors.ink, fontSize: 21, fontWeight: '900' },
  heartLabel: { color: colors.muted, fontSize: typography.secondary.fontSize, marginTop: 2 },
  chart: {
    alignItems: 'flex-end',
    backgroundColor: colors.lilac,
    borderRadius: 14,
    flex: 1,
    flexDirection: 'row',
    gap: 3,
    height: 82,
    justifyContent: 'space-around',
    overflow: 'hidden',
    paddingHorizontal: spacing.sm,
    paddingTop: spacing.sm,
  },
  bar: {
    backgroundColor: colors.primary,
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    flex: 1,
    opacity: 0.8,
  },
  createButton: {
    backgroundColor: '#A728F0',
    borderRadius: radii.pill,
    marginBottom: 0,
    marginTop: 0,
  },
});
