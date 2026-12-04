import { videoOutputProfileSchema, type VideoOutputProfile } from '@/src/domain/models/video';
import { validateVideoTimeline } from '@/src/domain/rules/videoValidation';
import type { VideoRenderer, VideoExportState } from './videoExportContracts';

export async function renderVideoExport(
  renderer: VideoRenderer,
  input: {
    profile: VideoOutputProfile;
    durationMs: number;
    scenes: Parameters<typeof validateVideoTimeline>[0];
  },
  onState: (state: VideoExportState) => void,
  signal?: AbortSignal,
) {
  try {
    const profile = videoOutputProfileSchema.parse(input.profile);
    const issues = validateVideoTimeline(input.scenes, input.durationMs);
    if (issues.length > 0) throw new Error('The video timeline is invalid.');
    if (signal?.aborted) throw new Error('Video export cancelled.');
    onState({ status: 'preparing', progress: 0 });
    onState({ status: 'rendering', progress: 0.25 });
    onState({ status: 'encoding', progress: 0.65 });
    const file = await renderer.renderVideo({ profile, durationMs: input.durationMs }, signal);
    if (signal?.aborted) throw new Error('Video export cancelled.');
    onState({ status: 'finalizing', progress: 0.9 });
    onState({ status: 'ready', file });
    return file;
  } catch (error) {
    const cancelled =
      signal?.aborted || (error instanceof Error && error.message === 'Video export cancelled.');
    if (cancelled) {
      await renderer.cleanupPartialFile?.();
      onState({ status: 'cancelled' });
      return null;
    }
    onState({
      status: 'failed',
      message: error instanceof Error ? error.message : 'The video could not be rendered.',
    });
    return null;
  }
}
