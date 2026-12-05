import { useEffect, useMemo, useRef, useState } from 'react';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

import { AppCard } from '@/src/components/cards/AppCard';
import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { ErrorState } from '@/src/components/feedback/ErrorState';
import { LoadingState } from '@/src/components/feedback/LoadingState';
import { AppHeader } from '@/src/components/layout/AppHeader';
import { Screen } from '@/src/components/layout/Screen';
import { exportPresets, type ExportPresetId, type ExportState } from '@/src/domain/models/export';
import { getCreationProject } from '@/src/state/creationProjectStore';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { templateRepository } from '@/src/data/repositories/fixtureTemplateRepository';
import type { Workout } from '@/src/domain/models/workout';
import type { TemplateDefinition } from '@/src/domain/models/template';
import { buildTemplateRenderModel } from '@/src/rendering/buildTemplateRenderModel';
import { ExportSurface } from '@/src/features/export/ExportSurface';
import { createExportFileName } from '@/src/features/export/fileNaming';
import { createViewShotRenderer } from '@/src/features/export/viewShotRenderer';
import { mediaLibraryAdapter, shareAdapter } from '@/src/features/export/nativeAdapters';
import { renderExport, saveExport, shareExport } from '@/src/features/export/exportCoordinator';
import { colors, radii, spacing, typography } from '@/src/design-system/theme';
import { videoOutputProfiles } from '@/src/domain/models/video';
import type { VideoExportState } from '@/src/features/video/videoExportContracts';
import { createNativeVideoRenderer } from '@/src/features/video/nativeVideoRenderer';
import { captureVideoFrames } from '@/src/features/video/captureVideoFrames';
import { renderVideoExport } from '@/src/features/video/videoExportCoordinator';
import { isVideoStoryAvailable } from '@/src/features/video/videoFeature';
import { storyRepository } from '@/src/data/repositories/storyRepository';

export default function ExportScreen() {
  const { projectId } = useLocalSearchParams<{ projectId: string }>();
  const [workout, setWorkout] = useState<Workout | null>(null);
  const [template, setTemplate] = useState<TemplateDefinition | null>(null);
  const [state, setState] = useState<ExportState>({ status: 'idle' });
  const [videoState, setVideoState] = useState<VideoExportState>({ status: 'idle' });
  const [videoFrameTimeMs, setVideoFrameTimeMs] = useState<number | undefined>();
  const [presetId, setPresetId] = useState<ExportPresetId>('social_portrait');
  const surfaceRef = useRef<View>(null);
  const videoAbortRef = useRef<AbortController | null>(null);
  const project = getCreationProject(projectId);

  useEffect(() => {
    if (!project) return;
    Promise.all([
      workoutRepository.getWorkoutById(project.workoutId),
      templateRepository.getTemplateById(project.templateId),
    ]).then(([foundWorkout, foundTemplate]) => {
      setWorkout(foundWorkout);
      setTemplate(foundTemplate);
      if (foundTemplate) {
        const matching = Object.entries(exportPresets).find(
          ([, preset]) => preset.aspectRatio === foundTemplate.aspectRatio,
        );
        if (matching) setPresetId(matching[0] as ExportPresetId);
      }
    });
  }, [project]);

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
  if (!project || !workout || !template || !model)
    return (
      <Screen>
        <LoadingState label="Preparing export" />
      </Screen>
    );
  const preset = exportPresets[presetId];
  const render = async () => {
    setVideoFrameTimeMs(undefined);
    const renderer = createViewShotRenderer(surfaceRef);
    const fileName = createExportFileName(workout, project.id, 'png');
    const file = await renderExport(
      renderer,
      { width: preset.width, height: preset.height, format: 'png' },
      fileName,
      setState,
    );
    if (file) {
      await storyRepository.markCompleted({
        projectId: project.id,
        outputUri: file.uri,
        outputKind: 'image',
      });
    }
  };
  const save = async () => {
    if (state.file) await saveExport(mediaLibraryAdapter, state.file, setState);
  };
  const share = async () => {
    if (state.file) await shareExport(shareAdapter, state.file, setState);
  };
  const renderVideo = async () => {
    const profile =
      presetId === 'social_portrait' ? videoOutputProfiles.portrait : videoOutputProfiles[presetId];
    const durationMs = 10_000;
    const controller = new AbortController();
    videoAbortRef.current = controller;
    try {
      const frames = await captureVideoFrames(surfaceRef, {
        durationMs,
        fps: profile.fps,
        width: profile.width,
        height: profile.height,
        signal: controller.signal,
        onFrame: setVideoFrameTimeMs,
      });
      const file = await renderVideoExport(
        createNativeVideoRenderer(frames),
        {
          profile,
          durationMs,
          scenes: [{ id: 'export', startMs: 0, durationMs, background: 'solid', animations: [] }],
        },
        setVideoState,
        controller.signal,
      );
      if (file) {
        await storyRepository.markCompleted({
          projectId: project.id,
          outputUri: file.uri,
          outputKind: 'video',
        });
      }
    } finally {
      videoAbortRef.current = null;
    }
  };
  const cancelVideo = () => videoAbortRef.current?.abort();
  const saveVideo = async () => {
    if (videoState.status !== 'ready') return;
    await MediaLibrary.requestPermissionsAsync(true);
    await MediaLibrary.createAssetAsync(videoState.file.uri);
  };
  const shareVideo = async () => {
    if (videoState.status !== 'ready' || !(await Sharing.isAvailableAsync())) return;
    await Sharing.shareAsync(videoState.file.uri, {
      mimeType: 'video/mp4',
      dialogTitle: 'Share your Mostra video story',
      UTI: 'public.mpeg-4',
    });
  };
  const busy = ['validating', 'rendering', 'saving', 'sharing'].includes(state.status);
  return (
    <Screen
      contentContainerStyle={styles.container}
      fixedHeader={<AppHeader title="Export story" onBack={() => router.back()} />}
    >
      <View ref={surfaceRef} collapsable={false} style={styles.surface}>
        <ExportSurface
          model={model}
          animationTimeMs={videoFrameTimeMs}
          routePoints={workout.route?.points}
        />
      </View>
      <Text style={styles.caption}>
        Rendered at {preset.width} × {preset.height} PNG
      </Text>
      <Text style={styles.sectionTitle}>Output size</Text>
      <View style={styles.options}>
        {Object.entries(exportPresets)
          .filter(([, option]) => option.aspectRatio === template.aspectRatio)
          .map(([id, option]) => (
            <Pressable
              accessibilityRole="button"
              key={id}
              onPress={() => setPresetId(id as ExportPresetId)}
              style={[styles.option, presetId === id && styles.selectedOption]}
            >
              <Text style={[styles.optionLabel, presetId === id && styles.selectedOptionLabel]}>
                {option.label}
              </Text>
              <Text style={[styles.optionMeta, presetId === id && styles.selectedOptionLabel]}>
                {option.width} × {option.height}
              </Text>
            </Pressable>
          ))}
      </View>
      {state.status === 'idle' && <PrimaryButton label="Render image" onPress={render} />}
      {isVideoStoryAvailable() && videoState.status === 'idle' && (
        <PrimaryButton label="Create video story" onPress={renderVideo} />
      )}
      {isVideoStoryAvailable() &&
        ['preparing', 'rendering', 'encoding', 'finalizing'].includes(videoState.status) && (
          <View style={styles.videoProgress}>
            <LoadingState label={`Creating video (${videoState.status})`} />
            <Pressable accessibilityRole="button" onPress={cancelVideo} style={styles.shareButton}>
              <Text style={styles.shareText}>Cancel video</Text>
            </Pressable>
          </View>
        )}
      {isVideoStoryAvailable() && videoState.status === 'ready' && (
        <AppCard>
          <Text style={styles.successTitle}>Video ready</Text>
          <Text style={styles.successBody}>{videoState.file.fileName}</Text>
          <View style={styles.actions}>
            <PrimaryButton label="Save video" onPress={saveVideo} />
            <Pressable accessibilityRole="button" onPress={shareVideo} style={styles.shareButton}>
              <Text style={styles.shareText}>Share video</Text>
            </Pressable>
          </View>
        </AppCard>
      )}
      {isVideoStoryAvailable() && videoState.status === 'failed' && (
        <View style={styles.videoError}>
          <Text style={styles.errorText}>{videoState.message}</Text>
          <ErrorState onRetry={renderVideo} />
        </View>
      )}
      {busy && (
        <LoadingState
          label={
            state.status === 'rendering'
              ? 'Rendering image'
              : state.status === 'saving'
                ? 'Saving image'
                : 'Opening share sheet'
          }
        />
      )}
      {state.status === 'ready' && state.file && (
        <AppCard>
          <Text style={styles.successTitle}>Image ready</Text>
          <Text style={styles.successBody}>{state.file.fileName}</Text>
          <View style={styles.actions}>
            <PrimaryButton label="Save to Photos" onPress={save} />
            <Pressable accessibilityRole="button" onPress={share} style={styles.shareButton}>
              <Text style={styles.shareText}>Share</Text>
            </Pressable>
          </View>
        </AppCard>
      )}
      {state.status === 'completed' && (
        <AppCard>
          <Text style={styles.successTitle}>
            {state.operation === 'share' ? 'Share sheet opened' : 'Saved to Photos'}
          </Text>
          <Text style={styles.successBody}>Mostra kept your project and customization intact.</Text>
          <PrimaryButton label="Back to editor" onPress={() => router.back()} />
        </AppCard>
      )}
      {state.status === 'cancelled' && (
        <AppCard>
          <Text style={styles.successTitle}>Share cancelled</Text>
          <Text style={styles.successBody}>Your rendered image is still ready.</Text>
          <PrimaryButton label="Try again" onPress={share} />
        </AppCard>
      )}
      {state.status === 'failed' && <ErrorState onRetry={state.file ? render : render} />}
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.md },
  surface: {
    alignSelf: 'center',
    backgroundColor: colors.surface,
    borderRadius: radii.lg,
    overflow: 'hidden',
    width: '76%',
  },
  caption: { color: colors.subtle, fontSize: typography.caption.fontSize, textAlign: 'center' },
  sectionTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
    marginTop: spacing.md,
  },
  options: { flexDirection: 'row', gap: spacing.sm },
  option: {
    borderColor: colors.border,
    borderRadius: radii.md,
    borderWidth: 1,
    flex: 1,
    padding: spacing.sm,
  },
  selectedOption: { backgroundColor: colors.primary, borderColor: colors.primary },
  optionLabel: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '800' },
  optionMeta: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: 3 },
  selectedOptionLabel: { color: colors.white },
  successTitle: {
    color: colors.ink,
    fontSize: typography.sectionTitle.fontSize,
    fontWeight: '800',
  },
  successBody: {
    color: colors.muted,
    fontSize: typography.secondary.fontSize,
    lineHeight: 20,
    marginTop: spacing.xs,
  },
  actions: { gap: spacing.sm, marginTop: spacing.lg },
  videoProgress: { gap: spacing.sm },
  videoError: { gap: spacing.sm },
  errorText: { color: colors.danger, fontSize: typography.caption.fontSize, lineHeight: 18 },
  shareButton: {
    alignItems: 'center',
    borderColor: colors.border,
    borderRadius: radii.pill,
    borderWidth: 1,
    minHeight: 52,
    justifyContent: 'center',
  },
  shareText: { color: colors.ink, fontSize: typography.secondary.fontSize, fontWeight: '700' },
});
