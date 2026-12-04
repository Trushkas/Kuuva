import { StyleSheet, Text, View } from 'react-native';

import { EmptyState } from '@/src/components/feedback/EmptyState';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function StoriesScreen() {
  return (
    <Screen>
      <BrandHeader />
      <Text style={styles.title}>My Stories</Text>
      <Text style={styles.subtitle}>Your exported workout creations will live here.</Text>
      <View style={styles.notice}>
        <Text style={styles.noticeTitle}>Stories library coming next</Text>
        <Text style={styles.noticeBody}>
          Static and animated story history will be added with durable project storage. Your current
          exports remain available through the device share and Photos workflows.
        </Text>
      </View>
      <EmptyState
        title="No saved stories yet"
        body="Create a story from any completed workout to begin."
        icon="play-circle-outline"
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  title: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.xl,
  },
  subtitle: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 24,
    marginTop: spacing.xs,
  },
  notice: {
    backgroundColor: colors.surfaceTint,
    borderColor: colors.border,
    borderRadius: 18,
    borderWidth: 1,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  noticeTitle: { color: colors.ink, fontSize: typography.sectionTitle.fontSize, fontWeight: '800' },
  noticeBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
