import * as MediaLibrary from 'expo-media-library';
import * as Sharing from 'expo-sharing';

import type {
  MediaLibraryAdapter,
  PermissionResult,
  SaveResult,
  ShareAdapter,
  ShareResult,
} from './exportContracts';
import type { RenderedImageFile } from '@/src/domain/models/export';

export const mediaLibraryAdapter: MediaLibraryAdapter = {
  async requestWritePermission(): Promise<PermissionResult> {
    const permission = await MediaLibrary.requestPermissionsAsync(true);
    return permission.granted ? 'granted' : permission.canAskAgain ? 'denied' : 'unavailable';
  },
  async saveImage(file: RenderedImageFile): Promise<SaveResult> {
    try {
      const asset = await MediaLibrary.createAssetAsync(file.uri);
      return { status: 'saved', uri: asset.uri };
    } catch (error) {
      return {
        status: 'failed',
        reason: error instanceof Error ? error.message : 'The image could not be saved.',
      };
    }
  },
};

export const shareAdapter: ShareAdapter = {
  async shareFile(file: RenderedImageFile): Promise<ShareResult> {
    try {
      if (!(await Sharing.isAvailableAsync())) return { status: 'unavailable' };
      await Sharing.shareAsync(file.uri, {
        mimeType: file.mimeType,
        dialogTitle: 'Share your Mostra story',
        UTI: file.mimeType === 'image/png' ? 'public.png' : 'public.jpeg',
      });
      return { status: 'shared' };
    } catch (error) {
      return {
        status: 'failed',
        reason: error instanceof Error ? error.message : 'The share sheet could not open.',
      };
    }
  },
};
