import { Platform, StyleSheet, Text, View } from 'react-native';
import { useState } from 'react';
import { router } from 'expo-router';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { SecondaryButton } from '@/src/components/buttons/SecondaryButton';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { syncWorkoutSource } from '@/src/features/connections/sync-coordinator';
import { mapHealthConnectWorkouts } from '@/src/integrations/health/health-connect-workout-mapper';
import { healthConnectDataSource } from '@/src/integrations/health/health-connect-module';
import { nativeHealthDataSource } from '@/src/integrations/health/healthkit-module';
import { mapHealthWorkouts } from '@/src/integrations/health/healthkit-workout-mapper';
import { completeOnboarding } from '@/src/storage/appStorage';

const platformSource = Platform.OS === 'ios' ? 'Apple Health' : 'Health Connect';

export default function ConnectSourceScreen() {
  const [status, setStatus] = useState<string | null>(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [importedCount, setImportedCount] = useState<number | null>(null);
  const connect = async () => {
    setIsConnecting(true);
    setStatus(null);
    const isIos = Platform.OS === 'ios';
    const result = await syncWorkoutSource(
      isIos ? 'apple_health' : 'health_connect',
      isIos ? nativeHealthDataSource : healthConnectDataSource,
      workoutRepository,
      isIos ? mapHealthWorkouts : mapHealthConnectWorkouts,
    );
    setIsConnecting(false);
    if (result.status === 'imported') {
      await completeOnboarding();
      setImportedCount(result.count);
      return;
    }
    if (result.status === 'empty') {
      setStatus(
        'No readable workouts were found in the last 180 days. Check Apple Health and try again.',
      );
    } else if (result.status === 'unavailable' || result.status === 'restricted') {
      setStatus(
        `${platformSource} is unavailable in this device configuration. You can still explore Mostra.`,
      );
    } else {
      setStatus(result.message);
    }
  };
  if (importedCount !== null) {
    return (
      <Screen contentContainerStyle={styles.container}>
        <AppHeader title="You’re connected" onBack={() => router.replace('/(tabs)/home')} />
        <View style={styles.content}>
          <View accessibilityLabel="Connection complete" style={styles.successIcon}>
            <Text style={styles.iconText}>✓</Text>
          </View>
          <Text style={styles.title}>Your workouts are ready.</Text>
          <Text style={styles.body}>
            Mostra imported {importedCount} {importedCount === 1 ? 'workout' : 'workouts'} from{' '}
            {platformSource}. Pick one to create your first story.
          </Text>
        </View>
        <View style={styles.actions}>
          <PrimaryButton
            label="Create my first story"
            onPress={() => router.replace('/(tabs)/workouts')}
          />
          <SecondaryButton label="Explore home" onPress={() => router.replace('/(tabs)/home')} />
        </View>
      </Screen>
    );
  }
  return (
    <Screen contentContainerStyle={styles.container}>
      <AppHeader title="Connect your data" onBack={() => router.back()} />
      <View style={styles.content}>
        <View style={styles.icon} accessibilityLabel={`${platformSource} source icon`}>
          <Text style={styles.iconText}>+</Text>
        </View>
        <Text style={styles.title}>Bring your workouts with you.</Text>
        <Text style={styles.body}>
          Mostra can use completed workouts from {platformSource} to help you create your next
          visual story.
        </Text>
        <View style={styles.callout}>
          <Text style={styles.calloutTitle}>Read-only and local</Text>
          <Text style={styles.calloutBody}>
            Mostra requests completed workout access only. Imported records stay on this device and
            are never uploaded.
          </Text>
        </View>
        {status && <Text style={styles.status}>{status}</Text>}
      </View>
      <View style={styles.actions}>
        <PrimaryButton
          label={isConnecting ? 'Connecting…' : `Connect ${platformSource}`}
          onPress={connect}
          disabled={isConnecting}
        />
        <SecondaryButton
          label="I’ll do this later"
          onPress={async () => {
            await completeOnboarding();
            router.replace('/(tabs)/home');
          }}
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
  successIcon: {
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
  status: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.md,
  },
  actions: { gap: spacing.sm },
});
