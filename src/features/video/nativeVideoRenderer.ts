import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';

import type { VideoRenderer } from './videoExportContracts';

type NativeVideoExportModule = {
  isAvailable(): Promise<boolean>;
  encodePngFrames(options: {
    frames: string[];
    width: number;
    height: number;
    fps: number;
    outputPath?: string;
  }): Promise<{
    uri: string;
    fileName: string;
    width: number;
    height: number;
    fps: number;
    durationMs: number;
  }>;
};

function getNativeModule() {
  try {
    return requireNativeModule<NativeVideoExportModule>('KUUVAVideoExport');
  } catch {
    return null;
  }
}

export function createNativeVideoRenderer(frames: readonly string[]): VideoRenderer {
  return {
    async renderVideo({ profile, durationMs }) {
      if (Platform.OS !== 'ios' && Platform.OS !== 'android') {
        throw new Error('Video export is not supported on this platform.');
      }
      const nativeModule = getNativeModule();
      if (!nativeModule || !(await nativeModule.isAvailable())) {
        throw new Error('Native video export is not available in this build.');
      }
      const result = await nativeModule.encodePngFrames({
        frames: [...frames],
        width: profile.width,
        height: profile.height,
        fps: profile.fps,
      });
      return {
        uri: result.uri,
        fileName: result.fileName,
        mimeType: 'video/mp4',
        width: result.width,
        height: result.height,
        durationMs: result.durationMs || durationMs,
      };
    },
  };
}
