import type { VideoScene, VideoTemplateDefinition } from '@/src/domain/models/video';

export type TimelineIssue = {
  code: 'scene_overlap' | 'scene_gap' | 'invalid_duration';
  sceneId: string;
};

export function validateVideoTimeline(
  scenes: readonly VideoScene[],
  durationMs: number,
): TimelineIssue[] {
  const issues: TimelineIssue[] = [];
  if (durationMs <= 0) return [{ code: 'invalid_duration', sceneId: 'timeline' }];
  const ordered = [...scenes].sort((left, right) => left.startMs - right.startMs);
  ordered.forEach((scene, index) => {
    if (scene.durationMs <= 0 || scene.startMs + scene.durationMs > durationMs)
      issues.push({ code: 'invalid_duration', sceneId: scene.id });
    const next = ordered[index + 1];
    if (next && scene.startMs + scene.durationMs > next.startMs)
      issues.push({ code: 'scene_overlap', sceneId: next.id });
    if (next && scene.startMs + scene.durationMs < next.startMs)
      issues.push({ code: 'scene_gap', sceneId: next.id });
  });
  return issues;
}

export function isVideoTemplateCompatible(
  template: VideoTemplateDefinition,
  input: {
    activityType: VideoTemplateDefinition['supportedActivityTypes'][number];
    hasRoute: boolean;
  },
) {
  return (
    template.supportedActivityTypes.includes(input.activityType) &&
    (!template.requiresRoute || input.hasRoute)
  );
}
