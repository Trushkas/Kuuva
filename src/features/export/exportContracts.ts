import type { ImageExportSettings, RenderedImageFile } from '@/src/domain/models/export';

export type PermissionResult = 'granted' | 'denied' | 'unavailable';
export type SaveResult =
  | { status: 'saved'; uri: string }
  | { status: 'denied'; reason: string }
  | { status: 'failed'; reason: string };
export type ShareResult =
  | { status: 'shared' }
  | { status: 'cancelled' }
  | { status: 'unavailable' }
  | { status: 'failed'; reason: string };
export interface ImageRenderer {
  render(settings: ImageExportSettings, fileName: string): Promise<RenderedImageFile>;
}
export interface MediaLibraryAdapter {
  requestWritePermission(): Promise<PermissionResult>;
  saveImage(file: RenderedImageFile): Promise<SaveResult>;
}
export interface ShareAdapter {
  shareFile(file: RenderedImageFile): Promise<ShareResult>;
}
