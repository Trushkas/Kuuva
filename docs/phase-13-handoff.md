# Phase 13 handoff: video-story productization

## Delivered in the initial slice

- Added curated animated template definitions for Cinematic, Stats Focus and
  Map Story.
- Added route requirements to video templates so map stories can never be
  selected without route data.
- Added a validated 1080p/30fps MP4 output profile contract for story,
  portrait and square formats.
- Added a feature flag kill switch; video remains hidden until native MP4
  proof-of-concept validation passes.
- Added a shared cancellable export coordinator with preparing, rendering,
  encoding, finalizing, ready, cancelled and failed states.
- Added partial-file cleanup on cancellation and timeline validation before
  rendering begins.
- Added local Expo video-export modules for silent H.264 MP4 encoding from
  rendered PNG frames on iOS (AVAssetWriter) and Android (MediaCodec/MediaMuxer).
- Added a JavaScript native-renderer adapter that keeps the feature behind the
  Phase 13 kill switch until device validation is complete.
- Wired the export screen to capture preview frames, invoke the cancellable
  video coordinator, and provide MP4 save/share actions when enabled.

## Deliberately gated

- Native iOS/Android MP4 encoders are implemented but not enabled yet.
- Source media, music catalogue, GIF, 4K and 60fps remain unsupported.
- Physical-device codec, memory, thermal, playback and cancellation proof is
  still required before enabling the feature flag.

## Verification

- TypeScript, ESLint and Prettier checks pass.
- The full JavaScript regression suite passes: 39 tests.
- Android `:app:assembleDebug --offline` passes, including compilation of the
  `kuuva-video-export` Kotlin module.
- The iOS simulator workspace build passes with limited parallelism (`-jobs 2`).
- Static image export remains covered by the existing regression suite.

## Remaining work before enablement

- Add richer video-specific preview controls once the first device proof passes.
- Validate a real iPhone and Android device for codec output, playback, memory,
  thermal behavior and cancellation cleanup.
- Enable `VIDEO_STORY_FEATURE_ENABLED` only after those device checks pass.
