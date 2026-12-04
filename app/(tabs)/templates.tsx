import { useEffect, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppCard } from '@/src/components/cards/AppCard';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { templateRepository } from '@/src/data/repositories/fixtureTemplateRepository';
import { workoutRepository } from '@/src/data/repositories/fixtureWorkoutRepository';
import { activityMetadata } from '@/src/domain/models/activityType';
import type { TemplateDefinition } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function TemplateSelectionScreen() {
  const { workoutId } = useLocalSearchParams<{ workoutId: string }>();
  const [state, setState] = useState<'loading' | 'ready' | 'error'>('loading');
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [templates, setTemplates] = useState<TemplateDefinition[]>([]);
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
        setTemplates(
          foundTemplates.filter(
            (template) => evaluateTemplateCompatibility(template, foundWorkout).compatible,
          ),
        );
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
      {templates.length === 0 ? (
        <EmptyState
          title="No compatible templates"
          body="This workout does not have enough data for the current template set."
          icon="color-palette-outline"
        />
      ) : (
        <View style={styles.list}>
          {templates.map((template) => (
            <Pressable
              key={template.id}
              accessibilityRole="button"
              onPress={() =>
                router.push({
                  pathname: '/(tabs)/editor',
                  params: { workoutId: workout.id, templateId: template.id },
                })
              }
              style={({ pressed }) => [styles.template, pressed && styles.pressed]}
            >
              <View
                style={[
                  styles.swatch,
                  { backgroundColor: template.background.value.split('|')[0] },
                ]}
              >
                <Text style={styles.swatchText}>K</Text>
              </View>
              <View style={styles.templateInfo}>
                <Text style={styles.templateName}>{template.name}</Text>
                <Text style={styles.templateDescription}>{template.description}</Text>
                <Text style={styles.templateMeta}>
                  {template.aspectRatio.replace('_', ' · ')} · {template.optionalMetrics.length}{' '}
                  optional metrics
                </Text>
              </View>
            </Pressable>
          ))}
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
  list: { gap: spacing.md },
  template: {
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: 20,
    borderWidth: 1,
    flexDirection: 'row',
    padding: spacing.md,
  },
  pressed: { opacity: 0.7 },
  swatch: {
    alignItems: 'center',
    borderRadius: 14,
    height: 88,
    justifyContent: 'center',
    width: 70,
  },
  swatchText: { color: colors.white, fontSize: 28, fontWeight: '800' },
  templateInfo: { flex: 1, marginLeft: spacing.md },
  templateName: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
  },
  templateDescription: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  templateMeta: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    marginTop: spacing.sm,
  },
});
