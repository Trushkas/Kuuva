import { Ionicons } from '@expo/vector-icons';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { Workout } from '@/src/domain/models/workout';
import { activityMetadata } from '@/src/domain/models/activityType';
import { colors, spacing, typography } from '@/src/design-system/theme';
import {
  formatDistance,
  formatDuration,
  formatPace,
  formatSpeed,
  formatWorkoutDate,
  formatWorkoutTime,
  getWorkoutDisplayTitle,
} from '@/src/utils/workoutFormat';

export function WorkoutRow({ workout, onPress }: { workout: Workout; onPress: () => void }) {
  const metadata = activityMetadata[workout.activityType];
  const displayTitle = getWorkoutDisplayTitle(workout);
  const secondary =
    workout.activityType === 'running'
      ? formatPace(workout.averagePaceSecondsPerKm)
      : workout.activityType === 'cycling'
        ? formatSpeed(workout.averageSpeedMetersPerSecond)
        : null;
  return (
    <Pressable
      accessibilityLabel={`Open ${displayTitle}`}
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.row, pressed && styles.pressed]}
    >
      <View style={styles.icon}>
        <Ionicons
          color={colors.primary}
          name={metadata.icon as keyof typeof Ionicons.glyphMap}
          size={20}
        />
      </View>
      <View style={styles.content}>
        <Text numberOfLines={1} style={styles.title}>
          {displayTitle}
        </Text>
        <Text style={styles.meta}>
          {formatWorkoutDate(workout.startDate)} · {formatWorkoutTime(workout.startDate)}
        </Text>
        <View style={styles.metrics}>
          <Text style={styles.metric}>{formatDuration(workout.durationSeconds)}</Text>
          {metadata.distanceRelevant &&
          workout.distanceMeters !== undefined &&
          workout.distanceMeters !== null ? (
            <Text style={styles.metric}>{formatDistance(workout.distanceMeters)}</Text>
          ) : null}
          {secondary ? <Text style={styles.metric}>{secondary}</Text> : null}
        </View>
      </View>
      <Ionicons color={colors.subtle} name="chevron-forward" size={18} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderBottomColor: colors.border,
    borderBottomWidth: 1,
    flexDirection: 'row',
    paddingVertical: spacing.md,
  },
  pressed: { opacity: 0.65 },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 18,
    height: 36,
    justifyContent: 'center',
    marginRight: spacing.md,
    width: 36,
  },
  content: { flex: 1 },
  title: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '700' },
  meta: { color: colors.subtle, fontSize: typography.caption.fontSize, marginTop: 3 },
  metrics: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.xs },
  metric: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '600' },
});
