import { Platform, StyleSheet, Text, View } from 'react-native';
import { router } from 'expo-router';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/src/components/buttons/SecondaryButton';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

const platformSource = Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect';

export default function ConnectSourceScreen() {
  return (
    <Screen contentContainerStyle={styles.container}>
      <AppHeader title="Connect your data" onBack={() => router.back()} />
      <View style={styles.content}>
        <View style={styles.icon} accessibilityLabel={`${platformSource} source icon`}>
          <Text style={styles.iconText}>+</Text>
        </View>
        <Text style={styles.title}>Bring your workouts with you.</Text>
        <Text style={styles.body}>
          KUUVA can use completed workouts from {platformSource} to help you create your next visual
          story.
        </Text>
        <View style={styles.callout}>
          <Text style={styles.calloutTitle}>Connection comes later</Text>
          <Text style={styles.calloutBody}>
            This preview does not request permissions. You can explore KUUVA first and connect a
            source when you are ready.
          </Text>
        </View>
      </View>
      <View style={styles.actions}>
        <PrimaryButton label="Continue to KUUVA" onPress={() => router.replace('/(tabs)/home')} />
        <SecondaryButton
          label="I’ll do this later"
          onPress={() => router.replace('/(tabs)/home')}
        />
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { paddingBottom: spacing.xl },
  content: { flex: 1, justifyContent: 'center' },
  icon: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 28,
    height: 56,
    justifyContent: 'center',
    marginBottom: spacing.lg,
    width: 56,
  },
  iconText: { color: colors.primary, fontSize: 32, fontWeight: '300' },
  title: {
    color: colors.ink,
    fontSize: typography.display.fontSize,
    fontWeight: '800',
    lineHeight: 46,
  },
  body: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 25,
    marginTop: spacing.md,
  },
  callout: {
    backgroundColor: colors.surfaceTint,
    borderRadius: 18,
    marginTop: spacing.xl,
    padding: spacing.lg,
  },
  calloutTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
  },
  calloutBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  actions: { gap: spacing.sm },
});
