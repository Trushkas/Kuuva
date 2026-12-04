import {
  imageExportSettingsSchema,
  type ExportState,
  type ImageExportSettings,
} from '@/src/domain/models/export';
import type { ImageRenderer, MediaLibraryAdapter, ShareAdapter } from './exportContracts';

export async function renderExport(
  renderer: ImageRenderer,
  settings: ImageExportSettings,
  fileName: string,
  onState: (state: ExportState) => void,
) {
  try {
    onState({ status: 'validating', operation: 'render' });
    const validSettings = imageExportSettingsSchema.parse(settings);
    onState({ status: 'rendering', operation: 'render' });
    const file = await renderer.render(validSettings, fileName);
    onState({ status: 'ready', file });
    return file;
  } catch (error) {
    onState({
      status: 'failed',
      error: {
        code: 'render_failed',
        message: error instanceof Error ? error.message : 'The image could not be rendered.',
      },
    });
    return null;
  }
}

export async function saveExport(
  adapter: MediaLibraryAdapter,
  file: NonNullable<ExportState['file']>,
  onState: (state: ExportState) => void,
) {
  onState({ status: 'saving', operation: 'save', file });
  const permission = await adapter.requestWritePermission();
  if (permission !== 'granted') {
    onState({
      status: 'failed',
      file,
      error: {
        code: 'permission_denied',
        message: 'Photo access is needed to save this image to your device.',
      },
    });
    return false;
  }
  const result = await adapter.saveImage(file);
  if (result.status === 'saved') {
    onState({ status: 'completed', operation: 'save', file });
    return true;
  }
  onState({ status: 'failed', file, error: { code: 'save_failed', message: result.reason } });
  return false;
}

export async function shareExport(
  adapter: ShareAdapter,
  file: NonNullable<ExportState['file']>,
  onState: (state: ExportState) => void,
) {
  onState({ status: 'sharing', operation: 'share', file });
  const result = await adapter.shareFile(file);
  if (result.status === 'shared') {
    onState({ status: 'completed', operation: 'share', file });
    return true;
  }
  if (result.status === 'cancelled') {
    onState({ status: 'cancelled', file });
    return false;
  }
  onState({
    status: 'failed',
    file,
    error: {
      code: result.status === 'unavailable' ? 'share_unavailable' : 'share_failed',
      message:
        result.status === 'unavailable'
          ? 'Sharing is not available on this device.'
          : result.reason,
    },
  });
  return false;
}
