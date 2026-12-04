import { z } from 'zod';

export const imageFormats = ['png', 'jpeg'] as const;
export type ImageFormat = (typeof imageFormats)[number];

export const exportPresets = {
  social_portrait: {
    id: 'social_portrait',
    label: 'Portrait',
    width: 1080,
    height: 1350,
    aspectRatio: 'portrait_4_5' as const,
  },
  story: {
    id: 'story',
    label: 'Story',
    width: 1080,
    height: 1920,
    aspectRatio: 'story_9_16' as const,
  },
  square: {
    id: 'square',
    label: 'Square',
    width: 1080,
    height: 1080,
    aspectRatio: 'square_1_1' as const,
  },
} as const;
export type ExportPresetId = keyof typeof exportPresets;

export const imageExportSettingsSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  format: z.enum(imageFormats),
  quality: z.number().min(0).max(1).optional(),
});
export type ImageExportSettings = z.infer<typeof imageExportSettingsSchema>;

export type RenderedImageFile = {
  uri: string;
  fileName: string;
  mimeType: 'image/png' | 'image/jpeg';
  width: number;
  height: number;
  fileSizeBytes?: number;
};
export type ExportStatus =
  | 'idle'
  | 'validating'
  | 'rendering'
  | 'ready'
  | 'saving'
  | 'sharing'
  | 'completed'
  | 'cancelled'
  | 'failed';
export type ExportErrorCode =
  | 'invalid_settings'
  | 'render_failed'
  | 'permission_denied'
  | 'save_failed'
  | 'share_unavailable'
  | 'share_failed'
  | 'file_invalid'
  | 'unknown';
export type ExportError = { code: ExportErrorCode; message: string };
export type ExportState = {
  status: ExportStatus;
  operation?: 'render' | 'save' | 'share';
  progress?: number;
  file?: RenderedImageFile;
  error?: ExportError;
};
