import { useCallback, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { ActivityType, Workout } from '@/src/domain/models/workout';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { WorkoutRow } from '@/src/features/workouts/WorkoutRow';
import { formatWorkoutDate, getWorkoutDisplayTitle } from '@/src/utils/workoutFormat';
import { syncWorkoutSource } from '@/src/features/connections/sync-coordinator';
import { healthConnectDataSource } from '@/src/integrations/health/health-connect-module';
import { nativeHealthDataSource } from '@/src/integrations/health/healthkit-module';
import { mapHealthConnectWorkouts } from '@/src/integrations/health/health-connect-workout-mapper';
import { mapHealthWorkouts } from '@/src/integrations/health/healthkit-workout-mapper';
import { Platform } from 'react-native';

type LibraryState =
  { status: 'loading' } | { status: 'ready'; workouts: Workout[] } | { status: 'error' };
type ActivityFilter = 'all' | 'run' | 'gym' | 'cycle' | 'walk' | 'other';
const filters: { key: ActivityFilter; label: string; types: ActivityType[] }[] = [
  { key: 'all', label: 'All', types: [] },
  { key: 'run', label: 'Run', types: ['running', 'hiking'] },
  { key: 'gym', label: 'Gym', types: ['strength_training', 'functional_training'] },
  { key: 'cycle', label: 'Cycle', types: ['cycling'] },
  { key: 'walk', label: 'Walk', types: ['walking'] },
  { key: 'other', label: 'Other', types: ['swimming', 'yoga', 'other'] },
];

export default function WorkoutsScreen() {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ActivityFilter>('all');
  const [state, setState] = useState<LibraryState>({ status: 'loading' });

  const load = () => {
    setState({ status: 'loading' });
    workoutRepository
      .getWorkouts()
      .then((workouts) => setState({ status: 'ready', workouts }))
      .catch(() => setState({ status: 'error' }));
  };
  const refresh = async () => {
    const isIos = Platform.OS === 'ios';
    setState({ status: 'loading' });
    await syncWorkoutSource(
      isIos ? 'apple_health' : 'health_connect',
      isIos ? nativeHealthDataSource : healthConnectDataSource,
      workoutRepository,
      isIos ? mapHealthWorkouts : mapHealthConnectWorkouts,
    );
    await load();
  };
  useFocusEffect(useCallback(load, []));
  const filteredWorkouts = useMemo(() => {
    if (state.status !== 'ready') return [];
    const normalized = query.trim().toLowerCase();
    return state.workouts.filter(
      (workout) =>
        (!normalized ||
          getWorkoutDisplayTitle(workout).toLowerCase().includes(normalized) ||
          activityMetadata[workout.activityType].label.toLowerCase().includes(normalized)) &&
        (selectedType === 'all' ||
          filters
            .find((filter) => filter.key === selectedType)
            ?.types.includes(workout.activityType) === true),
    );
  }, [query, selectedType, state]);
  const grouped = useMemo(
    () =>
      filteredWorkouts.reduce<Record<string, Workout[]>>((groups, workout) => {
        const date = new Date(workout.startDate);
        const key = date.toLocaleDateString(undefined, { month: 'long', year: 'numeric' });
        groups[key] = [...(groups[key] ?? []), workout];
        return groups;
      }, {}),
    [filteredWorkouts],
  );

  return (
    <Screen fixedHeader={<BrandHeader />}>
      <Text style={styles.eyebrow}>YOUR LIBRARY</Text>
      <Text style={styles.title}>Activities</Text>
      <Text style={styles.subtitle}>All your synced workouts in one place.</Text>
      <Pressable accessibilityRole="button" onPress={refresh} style={styles.refreshButton}>
        <Ionicons color={colors.primary} name="refresh-outline" size={17} />
        <Text style={styles.refreshText}>Refresh connected workouts</Text>
      </Pressable>
      <View style={styles.search}>
        <Ionicons color={colors.subtle} name="search" size={19} />
        <TextInput
          accessibilityLabel="Search workouts"
          onChangeText={setQuery}
          placeholder="Search workouts"
          placeholderTextColor={colors.subtle}
          style={styles.input}
          value={query}
        />
      </View>
      <ScrollView
        contentContainerStyle={styles.filters}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {filters.map((filter) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: selectedType === filter.key }}
            key={filter.key}
            onPress={() => setSelectedType(filter.key)}
            style={[styles.filter, selectedType === filter.key && styles.activeFilter]}
          >
            <Text
              style={[styles.filterText, selectedType === filter.key && styles.activeFilterText]}
            >
              {filter.label}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {state.status === 'loading' && <LoadingState label="Loading workouts" />}
      {state.status === 'error' && <ErrorState onRetry={load} />}
      {state.status === 'ready' && filteredWorkouts.length === 0 && (
        <EmptyState
          title={state.workouts.length === 0 ? 'No workouts yet' : 'No matches'}
          body={
            state.workouts.length === 0
              ? 'Workouts will appear here after a supported source is connected.'
              : 'Try a different search or clear the activity filter.'
          }
          icon="search-outline"
        />
      )}
      {state.status === 'ready' && filteredWorkouts.length > 0 && (
        <View style={styles.list}>
          {Object.entries(grouped).map(([month, workouts]) => {
            const distance = workouts.reduce((sum, item) => sum + (item.distanceMeters ?? 0), 0);
            const calories = workouts.every(
              (item) => item.activeEnergyKcal !== null && item.activeEnergyKcal !== undefined,
            )
              ? workouts.reduce((sum, item) => sum + (item.activeEnergyKcal ?? 0), 0)
              : null;
            return (
              <View key={month}>
                <View style={styles.groupHeader}>
                  <View>
                    <Text style={styles.groupLabel}>{month}</Text>
                    <Text style={styles.groupMeta}>
                      {workouts.length} {workouts.length === 1 ? 'workout' : 'workouts'}
                    </Text>
                  </View>
                  <Text style={styles.groupMeta}>
                    {distance > 0 ? `${(distance / 1000).toFixed(1)} km` : '—'} ·{' '}
                    {calories !== null ? `${Math.round(calories)} kcal` : '—'}
                  </Text>
                </View>
                {workouts.map((workout) => (
                  <WorkoutRow
                    key={workout.id}
                    onPress={() =>
                      router.replace({
                        pathname: '/(tabs)/workout/[id]',
                        params: { id: workout.id, origin: 'workouts' },
                      })
                    }
                    workout={workout}
                  />
                ))}
              </View>
            );
          })}
        </View>
      )}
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
  search: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flexDirection: 'row',
    marginTop: spacing.lg,
    paddingHorizontal: spacing.md,
  },
  input: {
    color: colors.ink,
    flex: 1,
    fontSize: typography.secondary.fontSize,
    minHeight: 48,
    paddingHorizontal: spacing.sm,
  },
  filters: { gap: spacing.sm, paddingBottom: spacing.sm, paddingTop: spacing.xs },
  filter: {
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  activeFilter: { backgroundColor: colors.primary, borderColor: colors.primary },
  filterText: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '700' },
  activeFilterText: { color: colors.white },
  list: { marginTop: 0 },
  refreshButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.lg,
  },
  refreshText: { color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' },
  groupLabel: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginBottom: spacing.xs,
    marginTop: 0,
  },
  groupHeader: {
    alignItems: 'flex-end',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  groupMeta: { color: colors.subtle, fontSize: typography.caption.fontSize, marginBottom: 4 },
});
