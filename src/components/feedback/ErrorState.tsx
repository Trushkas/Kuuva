import { StyleSheet, Text, View } from 'react-native';

import { SecondaryButton } from '@/src/components/buttons/SecondaryButton';
import { colors, spacing, typography } from '@/src/design-system/theme';

export function ErrorState({ onRetry }: { onRetry: () => void }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>That didn’t load.</Text>
      <Text style={styles.body}>
        Something interrupted this preview. Try again when you’re ready.
      </Text>
      <SecondaryButton label="Try again" onPress={onRetry} />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    alignItems: 'center',
    flex: 1,
    justifyContent: 'center',
    minHeight: 280,
    paddingHorizontal: spacing.lg,
  },
  title: { color: colors.ink, fontSize: typography.sectionTitle.fontSize, fontWeight: '700' },
  body: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginBottom: spacing.lg,
    marginTop: spacing.xs,
    textAlign: 'center',
  },
});
