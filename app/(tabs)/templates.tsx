import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/cards/AppCard';
import { TemplateCard } from '@/src/components/cards/TemplateCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { templateRepository } from '@/src/data/repositories/fixtureTemplateRepository';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { TemplateDefinition } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { colors, spacing, typography } from '@/src/design-system/theme';

type Pack = 'All' | 'Cinematic' | 'Stats' | 'Minimal' | 'Dynamic';

export default function TemplateSelectionScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
  const [pack, setPack] = useState<Pack>('All');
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
        <ErrorState onRetry={() => router.back()} />
      </Screen>
    );
  const metadata = activityMetadata[workout.activityType];
  const visibleTemplates = templates.filter((template) => {
    if (pack === 'All') return true;
    if (pack === 'Dynamic') return template.id === 'distance-focus';
    if (pack === 'Stats') return template.id === 'clean-stats';
    if (pack === 'Minimal') return template.id === 'clean-stats';
    return false;
  });
  return (
    <Screen>
      <AppHeader title="Choose a template" onBack={() => router.back()} />
      <View style={styles.context}>
        <Text style={styles.contextLabel}>{metadata.label.toUpperCase()}</Text>
        <Text style={styles.contextTitle}>{workout.title}</Text>
        <Text style={styles.contextBody}>
          Choose a look for this workout. You can adjust it in the editor.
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
          {visibleTemplates.map((template) => {
            const compatibility = evaluateTemplateCompatibility(template, workout);
            return (
              <TemplateCard
                key={template.id}
                compatible={compatibility.compatible}
                reason={compatibility.reason}
                template={template}
                onPress={() =>
                  router.push({
                    pathname: '/(tabs)/editor',
                    params: { workoutId: workout.id, templateId: template.id },
                  })
                }
              />
            );
          })}
        </View>
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  context: { paddingVertical: spacing.lg },
  contextLabel: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  contextTitle: {
    color: colors.ink,
    fontSize: typography.screenTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.xs,
  },
  contextBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 21,
    marginTop: spacing.sm,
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
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
