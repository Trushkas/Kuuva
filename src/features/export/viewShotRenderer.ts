import { captureRef } from 'react-native-view-shot';
import type { RefObject } from 'react';

import type { ImageExportSettings, RenderedImageFile } from '@/src/domain/models/export';
import type { ImageRenderer } from './exportContracts';

export function createViewShotRenderer(ref: RefObject<unknown>): ImageRenderer {
  return {
    async render(settings: ImageExportSettings, fileName: string): Promise<RenderedImageFile> {
      const uri = await captureRef(ref, {
        format: settings.format === 'jpeg' ? 'jpg' : 'png',
        quality: settings.quality ?? 1,
        result: 'tmpfile',
        width: settings.width,
        height: settings.height,
      });
      return {
        uri,
        fileName,
        mimeType: settings.format === 'jpeg' ? 'image/jpeg' : 'image/png',
        width: settings.width,
        height: settings.height,
      };
    },
  };
}
