import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/src/design-system/theme';

export function EmptyState({
  title,
  body,
  icon = 'sparkles-outline',
}: {
  title: string;
  body: string;
  icon?: keyof typeof Ionicons.glyphMap;
}) {
  return (
    <View style={styles.container}>
      <View style={styles.icon}>
        <Ionicons color={colors.primary} name={icon} size={22} />
      </View>
      <Text style={styles.title}>{title}</Text>
      <Text style={styles.body}>{body}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', paddingHorizontal: spacing.lg, paddingVertical: spacing.lg },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  title: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginTop: spacing.md,
  },
  body: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
