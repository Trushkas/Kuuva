import { useEffect, useState } from 'react';
import { router } from 'expo-router';
import { StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { AppCard } from '@/src/components/cards/AppCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { getHomeSummary, type HomeSummary } from '@/src/data/homeDataProvider';
import { colors, spacing, typography } from '@/src/design-system/theme';

type HomeState =
  { status: 'loading' } | { status: 'ready'; data: HomeSummary } | { status: 'error' };

export default function HomeScreen() {
  const [state, setState] = useState<HomeState>({ status: 'loading' });
  const load = () => {
    setState({ status: 'loading' });
    getHomeSummary()
      .then((data) => setState({ status: 'ready', data }))
      .catch(() => setState({ status: 'error' }));
  };
  useEffect(() => {
    load();
  }, []);

  return (
    <Screen>
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>KUUVA</Text>
          <Text style={styles.title}>Make it memorable.</Text>
        </View>
        <View style={styles.avatar} accessibilityLabel="Profile placeholder">
          <Text style={styles.avatarText}>K</Text>
        </View>
      </View>
      {state.status === 'loading' && <LoadingState label="Preparing your workspace" />}
      {state.status === 'error' && <ErrorState onRetry={load} />}
      {state.status === 'ready' && (
        <View style={styles.content}>
          <AppCard style={styles.connectionCard}>
            <Text style={styles.cardEyebrow}>START WITH A WORKOUT</Text>
            <Text style={styles.cardTitle}>Your next story starts here.</Text>
            <Text style={styles.cardBody}>
              Connect a workout source when you’re ready. Imported activities will appear here for
              you to style and share.
            </Text>
            <PrimaryButton
              label="Connect workout data"
              onPress={() => router.push('/(onboarding)/connect-source')}
              style={styles.cardButton}
            />
          </AppCard>
          <EmptyState
            title="No workouts yet"
            body="Once a workout is imported, this space will become your fast path to a finished fitness story."
            icon="sparkles-outline"
          />
          {state.data.sampleMode && (
            <AppCard style={styles.sampleCard}>
              <View style={styles.sampleHeader}>
                <Text style={styles.cardEyebrow}>DEVELOPMENT PREVIEW</Text>
                <Text style={styles.samplePill}>SAMPLE</Text>
              </View>
              <Text style={styles.sampleTitle}>A calm place for your best work.</Text>
              <Text style={styles.sampleBody}>
                {state.data.recentItemCount} sample activity preview is available for later phases.
              </Text>
            </AppCard>
          )}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: spacing.xl,
  },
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
  avatar: {
    alignItems: 'center',
    backgroundColor: colors.lilac,
    borderRadius: 20,
    height: 40,
    justifyContent: 'center',
    width: 40,
  },
  avatarText: { color: colors.primary, fontSize: 16, fontWeight: '800' },
  content: { gap: spacing.lg },
  connectionCard: { backgroundColor: colors.ink, overflow: 'hidden' },
  cardEyebrow: {
    color: colors.warm,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.1,
  },
  cardTitle: {
    color: colors.white,
    fontSize: 25,
    fontWeight: '800',
    lineHeight: 31,
    marginTop: spacing.sm,
  },
  cardBody: {
    color: colors.cardText,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginTop: spacing.sm,
  },
  cardButton: { marginTop: spacing.lg },
  sampleCard: { backgroundColor: colors.surfaceTint },
  sampleHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  samplePill: {
    backgroundColor: colors.lilac,
    borderRadius: 8,
    color: colors.primary,
    fontSize: 10,
    fontWeight: '800',
    letterSpacing: 0.6,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  sampleTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
  sampleBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
});
