# Phase 9 handoff: animated-video shared foundation

## Delivered in the initial slice

- Added versioned video template, scene, animation and export-job contracts.
- Added explicit 1080p story, square and portrait MP4 output profiles.
- Added deterministic easing, animation progress and scene lookup helpers.
- Added route validation, render-only simplification, normalized projection
  and progress interpolation without mutating source route data.
- Added Phase 9 unit coverage for timeline and route behavior.

## Verification

- TypeScript: pending final phase-wide run.
- ESLint: pending final phase-wide run.
- Automated tests: pending final phase-wide run.

## Not yet implemented

- Native iOS/Android video exporter and MP4 proof of concept.
- Animated template catalogue and video editor UI.
- Route-bearing native records; current health adapters only import workout
  summaries and route references.
- Video save/share integration and physical-device performance evidence.

The current app intentionally exposes only static templates. The Phase 9
shared contracts are not yet connected to a video template catalogue or MP4
export screen. HealthKit and Health Connect currently import workout summary
metrics, not GPS route coordinates, so route-dependent video templates must
remain unavailable until route acquisition and privacy review are complete.

Static image export remains unchanged by this slice.
