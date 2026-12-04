import type { VideoOutputProfile } from '@/src/domain/models/video';

export type VideoFile = {
  uri: string;
  fileName: string;
  mimeType: 'video/mp4';
  width: number;
  height: number;
  durationMs: number;
  fileSizeBytes?: number;
};

export type VideoExportStage = 'preparing' | 'rendering' | 'encoding' | 'finalizing';
export type VideoExportState =
  | { status: 'idle' }
  | { status: VideoExportStage; progress: number }
  | { status: 'ready'; file: VideoFile }
  | { status: 'cancelled' }
  | { status: 'failed'; message: string };

export type VideoRenderer = {
  renderVideo(
    settings: { profile: VideoOutputProfile; durationMs: number },
    signal?: AbortSignal,
  ): Promise<VideoFile>;
  cleanupPartialFile?: () => Promise<void>;
};
