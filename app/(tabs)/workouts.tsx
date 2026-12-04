import { useCallback, useMemo, useState } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { router, useFocusEffect } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import { activityMetadata } from '@/src/domain/models/activityType';
import { activityTypes, type ActivityType, type Workout } from '@/src/domain/models/workout';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { WorkoutRow } from '@/src/features/workouts/WorkoutRow';
import { formatWorkoutDate } from '@/src/utils/workoutFormat';
import { syncWorkoutSource } from '@/src/features/connections/sync-coordinator';
import { healthConnectDataSource } from '@/src/integrations/health/health-connect-module';
import { nativeHealthDataSource } from '@/src/integrations/health/healthkit-module';
import { mapHealthConnectWorkouts } from '@/src/integrations/health/health-connect-workout-mapper';
import { mapHealthWorkouts } from '@/src/integrations/health/healthkit-workout-mapper';
import { Platform } from 'react-native';

type LibraryState =
  { status: 'loading' } | { status: 'ready'; workouts: Workout[] } | { status: 'error' };

export default function WorkoutsScreen() {
  const [query, setQuery] = useState('');
  const [selectedType, setSelectedType] = useState<ActivityType | null>(null);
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
          workout.title.toLowerCase().includes(normalized) ||
          activityMetadata[workout.activityType].label.toLowerCase().includes(normalized)) &&
        (!selectedType || workout.activityType === selectedType),
    );
  }, [query, selectedType, state]);
  const grouped = useMemo(
    () =>
      filteredWorkouts.reduce<Record<string, Workout[]>>((groups, workout) => {
        const key = formatWorkoutDate(workout.startDate);
        groups[key] = [...(groups[key] ?? []), workout];
        return groups;
      }, {}),
    [filteredWorkouts],
  );

  return (
    <Screen>
      <Text style={styles.eyebrow}>YOUR LIBRARY</Text>
      <Text style={styles.title}>Workouts</Text>
      <Text style={styles.subtitle}>Choose a completed workout to start creating.</Text>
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
        <Pressable
          accessibilityRole="button"
          onPress={() => setSelectedType(null)}
          style={[styles.filter, !selectedType && styles.activeFilter]}
        >
          <Text style={[styles.filterText, !selectedType && styles.activeFilterText]}>All</Text>
        </Pressable>
        {activityTypes.map((type) => (
          <Pressable
            accessibilityRole="button"
            key={type}
            onPress={() => setSelectedType(selectedType === type ? null : type)}
            style={[styles.filter, selectedType === type && styles.activeFilter]}
          >
            <Text style={[styles.filterText, selectedType === type && styles.activeFilterText]}>
              {activityMetadata[type].label}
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
          {Object.entries(grouped).map(([date, workouts]) => (
            <View key={date}>
              <Text style={styles.groupLabel}>{date}</Text>
              {workouts.map((workout) => (
                <WorkoutRow
                  key={workout.id}
                  onPress={() =>
                    router.push({ pathname: '/(tabs)/workout/[id]', params: { id: workout.id } })
                  }
                  workout={workout}
                />
              ))}
            </View>
          ))}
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
  filters: { gap: spacing.sm, paddingVertical: spacing.md },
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
  list: { marginTop: spacing.sm },
  refreshButton: {
    alignItems: 'center',
    flexDirection: 'row',
    gap: spacing.xs,
    marginTop: spacing.md,
  },
  refreshText: { color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' },
  groupLabel: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginBottom: spacing.xs,
    marginTop: spacing.md,
  },
});
