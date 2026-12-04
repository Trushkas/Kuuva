import { captureRef } from 'react-native-view-shot';
import type { RefObject } from 'react';

export async function captureVideoFrames(
  ref: RefObject<unknown>,
  input: {
    durationMs: number;
    fps: number;
    width: number;
    height: number;
    signal?: AbortSignal;
    onFrame?: (timeMs: number) => void | Promise<void>;
  },
) {
  const frameCount = Math.max(1, Math.ceil((input.durationMs / 1000) * input.fps));
  const frames: string[] = [];

  for (let index = 0; index < frameCount; index += 1) {
    if (input.signal?.aborted) throw new Error('Video export cancelled.');
    await input.onFrame?.(index * (1000 / input.fps));

    // Allow the preview surface to finish its current React/native layout pass.
    await new Promise<void>((resolve) =>
      requestAnimationFrame(() => requestAnimationFrame(() => resolve())),
    );
    frames.push(
      await captureRef(ref, {
        format: 'png',
        result: 'tmpfile',
        width: input.width,
        height: input.height,
      }),
    );
  }

  return frames;
}
