import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, radii, spacing, typography } from '@/src/design-system/theme';

export function StatSummaryCard({
  workoutCount,
  distance,
  calories,
  duration,
}: {
  workoutCount: string;
  distance: string;
  calories: string;
  duration: string;
}) {
  const items = [
    ['walk-outline', workoutCount, 'Workouts'],
    ['navigate-outline', distance, 'Distance'],
    ['flame-outline', calories, 'Calories'],
    ['time-outline', duration, 'Duration'],
  ] as const;
  return (
    <View style={styles.card} accessibilityLabel="Workout summary">
      {items.map(([icon, value, label], index) => (
        <View key={label} style={[styles.item, index > 0 && styles.divider]}>
          <Ionicons color={colors.primary} name={icon} size={20} />
          <Text numberOfLines={1} style={styles.value}>
            {value}
          </Text>
          <Text style={styles.label}>{label}</Text>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surfaceTint,
    borderColor: colors.border,
    borderRadius: radii.lg,
    borderWidth: 1,
    flexDirection: 'row',
    paddingVertical: spacing.md,
  },
  item: { alignItems: 'center', flex: 1, minWidth: 0, paddingHorizontal: spacing.xs },
  divider: { borderLeftColor: colors.border, borderLeftWidth: 1 },
  value: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
    marginTop: 4,
  },
  label: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: 2 },
});
