import type { VideoAnimation, VideoScene } from '@/src/domain/models/video';

export function clampProgress(value: number) {
  return Math.min(1, Math.max(0, value));
}

export function easeProgress(value: number, easing: VideoAnimation['easing']) {
  const t = clampProgress(value);
  if (easing === 'ease_in') return t * t;
  if (easing === 'ease_out') return 1 - (1 - t) * (1 - t);
  if (easing === 'ease_in_out') return t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
  return t;
}

export function animationProgress(animation: VideoAnimation, timeMs: number) {
  if (!animation.enabled || timeMs <= animation.startMs) return 0;
  return easeProgress((timeMs - animation.startMs) / animation.durationMs, animation.easing);
}

export function sceneAtTime(scenes: readonly VideoScene[], timeMs: number) {
  return (
    scenes.find((scene) => timeMs >= scene.startMs && timeMs < scene.startMs + scene.durationMs) ??
    null
  );
}
