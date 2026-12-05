import { useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { EmptyState } from '@/src/components/feedback/EmptyState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { setCreationProject } from '@/src/state/creationProjectStore';
import { templateRepository } from '@/src/data/repositories/fixtureTemplateRepository';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { createCreationProject, type CreationProject } from '@/src/domain/models/creationProject';
import type { TemplateDefinition, WorkoutMetric } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { buildTemplateRenderModel } from '@/src/rendering/buildTemplateRenderModel';
import { TemplatePreview } from '@/src/features/creation/TemplatePreview';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import { storyRepository } from '@/src/data/repositories/storyRepository';

export default function EditorScreen() {
  const { workoutId, templateId } = useLocalSearchParams<{
    workoutId: string;
    templateId: string;
  }>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [template, setTemplate] = useState<TemplateDefinition | null>(null);
  const [project, setProject] = useState<CreationProject | null>(null);
  const [title, setTitle] = useState('');
  useEffect(() => {
    if (!workoutId || !templateId) return;
    Promise.all([
      workoutRepository.getWorkoutById(workoutId),
      templateRepository.getTemplateById(templateId),
    ]).then(([foundWorkout, foundTemplate]) => {
      if (!foundWorkout || !foundTemplate) return;
      const compatibility = evaluateTemplateCompatibility(foundTemplate, foundWorkout);
      const nextProject = createCreationProject(foundWorkout.id, foundTemplate);
      nextProject.customization.visibleMetrics = [
        ...foundTemplate.requiredMetrics,
        ...compatibility.availableOptionalMetrics,
      ];
      setWorkout(foundWorkout);
      setTemplate(foundTemplate);
      setProject(nextProject);
      setTitle(foundWorkout.title);
    });
  }, [templateId, workoutId]);
  useEffect(() => {
    if (project) {
      setCreationProject(project);
      void storyRepository.upsertDraft({
        projectId: project.id,
        workoutId: project.workoutId,
        templateId: project.templateId,
        title: project.titleOverride ?? workout?.title ?? 'Untitled story',
      });
    }
  }, [project, workout]);
  const model = useMemo(
    () =>
      workout && template && project
        ? buildTemplateRenderModel({
            workout,
            template,
            customization: project.customization,
            titleOverride: project.titleOverride,
          })
        : null,
    [project, template, workout],
  );
  if (!workout || !template || !project)
    return (
      <Screen>
        <LoadingState label="Preparing editor" />
      </Screen>
    );
  const availableOptions = [
    ...template.requiredMetrics,
    ...template.optionalMetrics,
  ] as WorkoutMetric[];
  const toggleMetric = (metric: WorkoutMetric) =>
    setProject((current) =>
      current
        ? {
            ...current,
            updatedAt: new Date().toISOString(),
            customization: {
              ...current.customization,
              visibleMetrics: current.customization.visibleMetrics.includes(metric)
                ? current.customization.visibleMetrics.filter((item) => item !== metric)
                : [...current.customization.visibleMetrics, metric],
            },
          }
        : current,
    );
  return (
    <Screen
      contentContainerStyle={styles.container}
      fixedHeader={<AppHeader title="Edit story" onBack={() => router.back()} />}
    >
      {model ? (
        <TemplatePreview model={model} />
      ) : (
        <EmptyState
          title="Preview unavailable"
          body="This template cannot render the selected workout."
          icon="warning-outline"
        />
      )}
      <Text style={styles.sectionTitle}>Customize</Text>
      <Text style={styles.label}>Title</Text>
      <TextInput
        accessibilityLabel="Story title"
        onChangeText={(value) => {
          setTitle(value);
          setProject({ ...project, titleOverride: value, updatedAt: new Date().toISOString() });
        }}
        style={styles.titleInput}
        value={title}
      />
      <Text style={styles.label}>Accent</Text>
      <View style={styles.options}>
        {template.customization.accentColors.map((color) => (
          <Pressable
            accessibilityLabel={`Accent ${color}`}
            accessibilityRole="button"
            key={color}
            onPress={() =>
              setProject({
                ...project,
                updatedAt: new Date().toISOString(),
                customization: { ...project.customization, accentColor: color },
              })
            }
            style={[
              styles.colorOption,
              { backgroundColor: color },
              project.customization.accentColor === color && styles.selectedOption,
            ]}
          />
        ))}
      </View>
      <Text style={styles.label}>Visible metrics</Text>
      <View style={styles.metricOptions}>
        {availableOptions.map((metric) => (
          <Pressable
            accessibilityRole="button"
            key={metric}
            onPress={() => toggleMetric(metric)}
            style={[
              styles.metricOption,
              project.customization.visibleMetrics.includes(metric) && styles.selectedMetric,
            ]}
          >
            <Text
              style={[
                styles.metricText,
                project.customization.visibleMetrics.includes(metric) && styles.selectedMetricText,
              ]}
            >
              {metric}
            </Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.switchRow}>
        <Text style={styles.switchText}>Show activity label</Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: project.customization.activityLabelVisible }}
          onPress={() =>
            setProject({
              ...project,
              updatedAt: new Date().toISOString(),
              customization: {
                ...project.customization,
                activityLabelVisible: !project.customization.activityLabelVisible,
              },
            })
          }
          style={[styles.toggle, project.customization.activityLabelVisible && styles.toggleOn]}
        >
          <View style={styles.toggleKnob} />
        </Pressable>
      </View>
      <PrimaryButton
        label="Export image"
        onPress={() =>
          router.push({ pathname: '/(tabs)/export', params: { projectId: project.id } })
        }
        style={styles.done}
      />
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  sectionTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  label: {
    color: colors.muted,
    fontSize: typography.caption.fontSize,
    fontWeight: '800',
    letterSpacing: 0.8,
    marginTop: spacing.sm,
    textTransform: 'uppercase',
  },
  titleInput: {
    backgroundColor: colors.surface,
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    color: colors.ink,
    fontSize: typography.secondary.fontSize,
    minHeight: 48,
    paddingHorizontal: spacing.md,
  },
  options: { flexDirection: 'row', gap: spacing.sm },
  colorOption: { borderRadius: 18, height: 36, width: 36 },
  selectedOption: { borderColor: colors.ink, borderWidth: 3 },
  metricOptions: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  metricOption: {
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.sm,
    paddingVertical: 8,
  },
  selectedMetric: { backgroundColor: colors.primary, borderColor: colors.primary },
  metricText: { color: colors.muted, fontSize: typography.caption.fontSize, fontWeight: '700' },
  selectedMetricText: { color: colors.white },
  switchRow: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.sm,
  },
  switchText: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '600' },
  toggle: {
    backgroundColor: colors.border,
    borderRadius: 15,
    height: 30,
    justifyContent: 'center',
    padding: 3,
    width: 52,
  },
  toggleOn: { backgroundColor: colors.primary },
  toggleKnob: { backgroundColor: colors.white, borderRadius: 12, height: 24, width: 24 },
  done: { marginTop: spacing.md },
});
