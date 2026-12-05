import { useEffect, useMemo, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';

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
import { getWorkoutDisplayTitle } from '@/src/utils/workoutFormat';

const visualTemplateOptions = [
  {
    id: 'cinematic',
    label: 'Cinematic',
    image: require('../../assets/templates/mostra-sunrise-run.png'),
  },
  {
    id: 'stats-focus',
    label: 'Stats Focus',
    image: require('../../assets/templates/mostra-workout-summary.png'),
  },
  {
    id: 'minimal',
    label: 'Minimal',
    image: require('../../assets/templates/mostra-minimal-run.png'),
  },
  {
    id: 'dynamic',
    label: 'Dynamic',
    image: require('../../assets/templates/mostra-dynamic-runner.png'),
  },
  {
    id: 'map-story',
    label: 'Map Story',
    image: require('../../assets/templates/mostra-neon-route.png'),
  },
  { id: 'clean', label: 'Clean', image: require('../../assets/templates/mostra-neon-stats.png') },
] as const;

const editorModes = [
  ['Template', 'grid-outline'],
  ['Text', 'text-outline'],
  ['Data', 'bar-chart-outline'],
  ['Map', 'location-outline'],
  ['Style', 'color-palette-outline'],
  ['Music', 'musical-notes-outline'],
  ['Speed', 'speedometer-outline'],
] as const;

export default function EditorScreen() {
  const { workoutId, templateId, visualTemplateId } = useLocalSearchParams<{
    workoutId: string;
    templateId: string;
    visualTemplateId?: string;
  }>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [template, setTemplate] = useState<TemplateDefinition | null>(null);
  const [project, setProject] = useState<CreationProject | null>(null);
  const [title, setTitle] = useState('');
  const [activeMode, setActiveMode] = useState('Template');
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
      setTitle(getWorkoutDisplayTitle(foundWorkout));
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
  const selectedVisual =
    visualTemplateOptions.find((item) => item.id === visualTemplateId) ??
    visualTemplateOptions.find(
      (item) => item.id === (template.id === 'distance-focus' ? 'cinematic' : 'stats-focus'),
    )!;
  const goNext = () =>
    router.push({ pathname: '/(tabs)/export', params: { projectId: project.id } });
  return (
    <Screen
      contentContainerStyle={styles.container}
      fixedHeader={
        <View style={styles.editorHeader}>
          <AppHeader title="Edit Story" onBack={() => router.back()} />
          <Pressable accessibilityRole="button" onPress={goNext} style={styles.nextButton}>
            <Text style={styles.nextText}>Next</Text>
          </Pressable>
        </View>
      }
    >
      <View style={styles.previewFrame}>
        <Image
          accessibilityLabel={`${selectedVisual.label} story preview`}
          source={selectedVisual.image}
          style={styles.previewImage}
        />
        <View style={styles.durationBadge}>
          <Text style={styles.durationText}>0:10</Text>
        </View>
        <View style={styles.previewControls}>
          <Text style={styles.pause}>Ⅱ</Text>
          <Text style={styles.previewTime}>0:03 / 0:10</Text>
          <View style={styles.progress}>
            <View style={styles.progressFill} />
          </View>
          <Text style={styles.fullscreen}>⛶</Text>
        </View>
      </View>
      <ScrollView
        contentContainerStyle={styles.modeBar}
        horizontal
        showsHorizontalScrollIndicator={false}
      >
        {editorModes.map(([mode, icon]) => (
          <Pressable
            key={mode}
            onPress={() => setActiveMode(mode)}
            style={[styles.mode, activeMode === mode && styles.modeSelected]}
          >
            <Text style={[styles.modeIcon, activeMode === mode && styles.modeSelectedText]}>
              {icon === 'text-outline' ? 'Aa' : '◈'}
            </Text>
            <Text style={[styles.modeLabel, activeMode === mode && styles.modeSelectedText]}>
              {mode}
            </Text>
          </Pressable>
        ))}
      </ScrollView>
      {activeMode === 'Template' ? (
        <ScrollView
          contentContainerStyle={styles.templateStrip}
          horizontal
          showsHorizontalScrollIndicator={false}
        >
          {visualTemplateOptions.map((item) => (
            <Pressable key={item.id} onPress={() => undefined} style={styles.templateChoice}>
              <Image
                source={item.image}
                style={[
                  styles.templateThumb,
                  item.id === selectedVisual.id && styles.templateThumbSelected,
                ]}
              />
              <Text
                style={[
                  styles.templateLabel,
                  item.id === selectedVisual.id && styles.templateLabelSelected,
                ]}
              >
                {item.label}
              </Text>
            </Pressable>
          ))}
        </ScrollView>
      ) : null}
      {activeMode === 'Text' ? (
        <View style={styles.panel}>
          <Text style={styles.label}>Story title</Text>
          <TextInput
            accessibilityLabel="Story title"
            onChangeText={(value) => {
              setTitle(value);
              setProject({ ...project, titleOverride: value, updatedAt: new Date().toISOString() });
            }}
            style={styles.titleInput}
            value={title}
          />
        </View>
      ) : null}
      {activeMode === 'Data' ? (
        <View style={styles.panel}>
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
                    project.customization.visibleMetrics.includes(metric) &&
                      styles.selectedMetricText,
                  ]}
                >
                  {metric}
                </Text>
              </Pressable>
            ))}
          </View>
        </View>
      ) : null}
      {model && activeMode === 'Style' ? <TemplatePreview model={model} /> : null}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  editorHeader: { alignItems: 'center', flexDirection: 'row', justifyContent: 'space-between' },
  nextButton: {
    backgroundColor: colors.primary,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.lg,
    paddingVertical: 10,
  },
  nextText: { color: colors.white, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  previewFrame: {
    alignSelf: 'center',
    aspectRatio: 0.62,
    backgroundColor: colors.ink,
    borderRadius: 22,
    maxHeight: 560,
    maxWidth: 360,
    overflow: 'hidden',
    position: 'relative',
    width: '100%',
  },
  previewImage: { height: '100%', width: '100%' },
  durationBadge: {
    backgroundColor: 'rgba(20,20,30,0.75)',
    borderRadius: radii.pill,
    paddingHorizontal: 10,
    paddingVertical: 5,
    position: 'absolute',
    right: 12,
    top: 12,
  },
  durationText: { color: colors.white, fontSize: 14, fontWeight: '800' },
  previewControls: {
    alignItems: 'center',
    bottom: 12,
    flexDirection: 'row',
    gap: spacing.sm,
    left: 12,
    position: 'absolute',
    right: 12,
  },
  pause: {
    alignItems: 'center',
    backgroundColor: 'rgba(20,20,30,0.75)',
    borderRadius: 18,
    color: colors.white,
    fontSize: 18,
    height: 36,
    paddingTop: 6,
    textAlign: 'center',
    width: 36,
  },
  previewTime: { color: colors.white, fontSize: 11, fontWeight: '700' },
  progress: { backgroundColor: 'rgba(255,255,255,0.55)', borderRadius: 4, flex: 1, height: 5 },
  progressFill: { backgroundColor: '#B65AFF', borderRadius: 4, height: 5, width: '35%' },
  fullscreen: { color: colors.white, fontSize: 22 },
  modeBar: { gap: spacing.sm, paddingVertical: spacing.sm },
  mode: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    minWidth: 74,
    paddingHorizontal: spacing.sm,
    paddingVertical: spacing.sm,
  },
  modeSelected: { backgroundColor: '#F4ECFF', borderColor: colors.primary, borderWidth: 2 },
  modeIcon: { color: colors.ink, fontSize: 22, fontWeight: '800' },
  modeLabel: { color: colors.ink, fontSize: 12, fontWeight: '700', marginTop: 3 },
  modeSelectedText: { color: colors.primary },
  templateStrip: { gap: spacing.sm, paddingBottom: spacing.sm },
  templateChoice: { alignItems: 'center', width: 92 },
  templateThumb: { aspectRatio: 0.66, borderRadius: 12, width: 86 },
  templateThumbSelected: { borderColor: colors.primary, borderWidth: 3 },
  templateLabel: { color: colors.ink, fontSize: 11, fontWeight: '700', marginTop: 5 },
  templateLabelSelected: { color: colors.primary },
  panel: { gap: spacing.sm },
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
