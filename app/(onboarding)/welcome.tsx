import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function WelcomeScreen() {
  return (
    <Screen contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <View style={styles.mark} accessibilityLabel="KUUVA mark">
          <Text style={styles.markText}>K</Text>
        </View>
        <Text style={styles.wordmark}>KUUVA</Text>
        <Text style={styles.eyebrow}>YOUR WORKOUT. YOUR STORY.</Text>
        <Text style={styles.title}>Create your fitness story.</Text>
        <Text style={styles.body}>
          Turn the workouts you already complete into beautiful graphics and videos worth sharing.
        </Text>
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          label="Get started"
          onPress={() => router.push('/(onboarding)/connect-source')}
          accessibilityHint="Explains how to connect workout data"
        />
        <Text style={styles.note}>
          No account required. You can continue without connecting data.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'space-between', paddingBottom: spacing.xl, paddingTop: spacing.xl },
  hero: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 420,
  },
  mark: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: 24,
    height: 64,
    justifyContent: 'center',
    marginBottom: spacing.lg,
    transform: [{ rotate: '-8deg' }],
    width: 64,
  },
  markText: { color: colors.white, fontSize: 36, fontWeight: '800' },
  wordmark: { color: colors.ink, fontSize: 18, fontWeight: '800', letterSpacing: 5 },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: spacing.xxl,
  },
  title: {
    color: colors.ink,
    fontSize: typography.display.fontSize,
    fontWeight: '800',
    lineHeight: 48,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  body: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 25,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  footer: { gap: spacing.md },
  note: {
    color: colors.subtle,
    fontSize: typography.caption.fontSize,
    lineHeight: 18,
    textAlign: 'center',
  },
});
