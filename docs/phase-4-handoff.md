# Phase 4 handoff: shared static export

## Delivered

- Added versioned image export contracts with fixed presets:
  - Social portrait: 1080x1350
  - Story: 1080x1920
  - Square: 1080x1080
- Added a dedicated export surface that reuses the template render model and keeps preview/export content aligned.
- Added explicit-size image capture through `react-native-view-shot` using temporary files.
- Added native save-to-Photos support through `expo-media-library` with permission handling.
- Added native share-sheet support through `expo-sharing`, including unavailable and cancelled states.
- Added deterministic, sanitized export filenames.
- Added export progress, success, cancellation, and actionable error states.
- Added the editor-to-export handoff and native media-library configuration.

## Verification

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Automated tests: 15 passed.
- Expo iOS and Android bundles: passed.
- iOS simulator native build: passed with `xcodebuild` using `ios/KUUVA.xcworkspace`.
- Android debug APK: generated at `android/app/build/outputs/apk/debug/app-debug.apk`.

## Scope notes

- Phase 4 intentionally exports static images only; video export is not included.
- PNG is the supported UI format in this phase; the export contract is ready for JPEG when needed.
- The captured temporary file remains available for the immediate save/share operation. A persistent export history and background stale-file cleanup are deferred to a later phase.
- Save/share behavior still needs final verification on a physical iOS device and Android device because permissions, Photos, and native share targets are device/runtime behavior.
