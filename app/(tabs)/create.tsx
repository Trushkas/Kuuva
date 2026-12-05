import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { BrandHeader } from '@/src/components/layout/BrandHeader';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function CreateScreen() {
  return (
    <Screen fixedHeader={<BrandHeader />}>
      <View style={styles.content}>
        <Text style={styles.eyebrow}>CREATE</Text>
        <Text style={styles.title}>Turn a workout into a story.</Text>
        <Text style={styles.body}>
          Choose a completed workout, pick a visual style and make something worth sharing.
        </Text>
        <PrimaryButton label="Choose a workout" onPress={() => router.push('/(tabs)/workouts')} />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  content: { flex: 1, justifyContent: 'center', paddingBottom: spacing.xxl },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.4,
  },
  title: {
    color: colors.ink,
    fontSize: typography.display.fontSize,
    fontWeight: '800',
    lineHeight: 44,
    marginTop: spacing.sm,
  },
  body: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 25,
    marginBottom: spacing.xl,
    marginTop: spacing.md,
  },
});
