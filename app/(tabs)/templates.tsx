import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { Ionicons } from '@expo/vector-icons';

import { TemplateCard } from '@/src/components/cards/TemplateCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { Screen } from '@/src/components/layout/Screen';
import { templateRepository } from '@/src/data/repositories/fixtureTemplateRepository';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { TemplateDefinition } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import { getWorkoutDisplayTitle } from '@/src/utils/workoutFormat';

type Pack = 'All' | 'Cinematic' | 'Stats' | 'Minimal' | 'Dynamic';

export default function TemplateSelectionScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const returnToWorkout = () => (workoutId ? router.back() : router.replace('/(tabs)/workouts'));
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
  const [pack, setPack] = useState<Pack>('All');
  const [selectedId, setSelectedId] = useState<string | null>(null);
  useEffect(() => {
    if (!workoutId) {
      setState('error');
      return;
    }
    Promise.all([workoutRepository.getWorkoutById(workoutId), templateRepository.getTemplates()])
      .then(([foundWorkout, foundTemplates]) => {
        if (!foundWorkout) {
          setState('error');
          return;
        }
        setWorkout(foundWorkout);
        setTemplates(foundTemplates);
        setSelectedId(foundTemplates[0]?.id ?? null);
        setState('ready');
      })
      .catch(() => setState('error'));
  }, [workoutId]);
  if (state === 'loading')
    return (
      <Screen>
        <LoadingState label="Preparing templates" />
      </Screen>
    );
  if (state === 'error' || !workout)
    return (
      <Screen>
        <ErrorState onRetry={returnToWorkout} />
      </Screen>
    );
  const metadata = activityMetadata[workout.activityType];
  const catalogue = [
    {
      id: 'cinematic',
      name: 'Cinematic',
      previewImage: require('../../assets/templates/mostra-sunrise-run.png'),
      template: templates.find((item) => item.id === 'distance-focus'),
      pack: 'Cinematic',
    },
    {
      id: 'stats-focus',
      name: 'Stats Focus',
      previewImage: require('../../assets/templates/mostra-workout-summary.png'),
      template: templates.find((item) => item.id === 'clean-stats'),
      pack: 'Stats',
    },
    {
      id: 'minimal',
      name: 'Minimal',
      previewImage: require('../../assets/templates/mostra-minimal-run.png'),
      template: templates.find((item) => item.id === 'clean-stats'),
      pack: 'Minimal',
    },
    {
      id: 'dynamic',
      name: 'Dynamic',
      previewImage: require('../../assets/templates/mostra-dynamic-runner.png'),
      template: templates.find((item) => item.id === 'distance-focus'),
      pack: 'Dynamic',
    },
    {
      id: 'map-story',
      name: 'Map Story',
      previewImage: require('../../assets/templates/mostra-neon-route.png'),
      template: templates.find((item) => item.id === 'distance-focus'),
      pack: 'Cinematic',
    },
    {
      id: 'clean',
      name: 'Clean',
      previewImage: require('../../assets/templates/mostra-neon-stats.png'),
      template: templates.find((item) => item.id === 'clean-stats'),
      pack: 'Minimal',
    },
  ].filter((item) => item.template);
  const visibleTemplates = catalogue.filter((item) => pack === 'All' || item.pack === pack);
  const selected = catalogue.find((item) => item.id === selectedId) ?? catalogue[0];
  return (
    <Screen
      fixedHeader={
        <View style={styles.header}>
          <Pressable accessibilityLabel="Go back" onPress={returnToWorkout} style={styles.back}>
            <Ionicons color={colors.ink} name="chevron-back" size={28} />
          </Pressable>
          <Text style={styles.headerTitle}>Choose a Template</Text>
          <View style={styles.headerSpacer} />
        </View>
      }
      fixedFooter={
        <Pressable
          accessibilityRole="button"
          disabled={!selected}
          onPress={() =>
            selected?.template &&
            router.push({
              pathname: '/(tabs)/editor',
              params: {
                workoutId: workout.id,
                templateId: selected.template.id,
                visualTemplateId: selected.id,
              },
            })
          }
          style={styles.useButton}
        >
          <Text style={styles.useButtonText}>Use This Template</Text>
          <Ionicons color={colors.white} name="arrow-forward" size={24} />
        </Pressable>
      }
    >
      <View style={styles.context}>
        <Text style={styles.contextTitle}>Pick a Style for Your Story</Text>
        <Text style={styles.contextBody}>
          Turn your {getWorkoutDisplayTitle(workout)} into a stunning visual.
        </Text>
      </View>
      <ScrollView
        contentContainerStyle={styles.packs}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {(['All', 'Cinematic', 'Stats', 'Minimal', 'Dynamic'] as Pack[]).map((item) => (
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ selected: pack === item }}
            key={item}
            onPress={() => setPack(item)}
            style={[styles.pack, pack === item && styles.activePack]}
          >
            <Text style={[styles.packText, pack === item && styles.activePackText]}>{item}</Text>
          </Pressable>
        ))}
      </ScrollView>
      {visibleTemplates.length === 0 ? (
        <EmptyState
          title="No compatible templates"
          body="This workout does not have enough data for the current template set."
          icon="color-palette-outline"
        />
      ) : (
        <View style={styles.grid}>
          {visibleTemplates.map((item) => {
            const template = item.template!;
            const compatibility = evaluateTemplateCompatibility(template, workout);
            return (
              <TemplateCard
                key={item.id}
                compatible={compatibility.compatible}
                reason={compatibility.reason}
                template={template}
                displayName={item.name}
                previewImage={item.previewImage}
                selected={selectedId === item.id}
                onPress={() => setSelectedId(item.id)}
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  header: {
    alignItems: 'center',
    flexDirection: 'row',
    height: 56,
    justifyContent: 'space-between',
  },
  back: { alignItems: 'flex-start', justifyContent: 'center', width: 44 },
  headerTitle: { color: colors.ink, fontSize: 21, fontWeight: '800' },
  headerSpacer: { width: 44 },
  context: { paddingBottom: spacing.sm, paddingTop: spacing.lg },
  contextTitle: {
    color: colors.ink,
    fontSize: 29,
    fontWeight: '900',
  },
  contextBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginTop: spacing.xs,
  },
  packs: { gap: spacing.sm, paddingVertical: spacing.md },
  pack: {
    borderColor: colors.border,
    borderRadius: 999,
    borderWidth: 1,
    paddingHorizontal: spacing.md,
    paddingVertical: 9,
  },
  activePack: { backgroundColor: colors.primary, borderColor: colors.primary },
  packText: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '700' },
  activePackText: { color: colors.white },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm, marginTop: spacing.md },
  useButton: {
    alignItems: 'center',
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    flexDirection: 'row',
    gap: spacing.md,
    justifyContent: 'center',
    marginBottom: 0,
    marginTop: 0,
    minHeight: 58,
  },
  useButtonText: { color: colors.white, fontSize: 19, fontWeight: '800' },
});
