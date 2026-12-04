# Phase 6 handoff: Android Health Connect integration

## Delivered

- Added the Android Health Connect adapter as a local Expo module in `modules/health-connect`.
- Added runtime provider status handling for available, unavailable, and update-required states.
- Added only `READ_EXERCISE` and the Health Connect provider package query declaration; no write or route permissions are requested.
- Added verified permission requests through the Health Connect permission controller before reading workouts.
- Added paged `ExerciseSessionRecord` queries with bounded date range and page-size handling.
- Added serializable Kotlin DTOs using ISO timestamps, provider record IDs, normalized duration, and null optional metrics.
- Added a Health Connect-specific mapper into the shared `Workout` model with centralized exercise-type fallback behavior.
- Reused the Phase 5 provider-neutral coordinator and duplicate-safe local repository.
- Android onboarding now selects Health Connect while iOS continues using HealthKit.
- Raised the Android native minimum SDK to API 26, matching the Health Connect client requirement.

## Verification

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Automated tests: 23 passed.
- Expo iOS and Android bundles: passed during the Phase 5/6 verification cycle.
- Android debug build: passed with `kuuva-health-connect` autolinked.
- iOS HealthKit native build remains previously verified and unchanged by the Android module.

## Known validation boundary

Health Connect requires an Android 9+ device/emulator with Google Play services and an available Health Connect provider. The build verifies the Kotlin bridge, manifest declarations, permission contract, and shared import path, but real permission UI and records still require an Android device or a configured Google APIs emulator. Detailed distance, energy, and heart-rate records remain deferred; this phase imports exercise sessions with those fields null when not included.
