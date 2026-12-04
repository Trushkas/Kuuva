# Phase 12 handoff: route data and map experience

## Delivered

- Added versioned normalized route references with source route identity.
- Added route validation that filters invalid coordinates before persistence
  without logging or transmitting the rejected points.
- Added bounded HealthKit route payloads (maximum 1,200 render points) while
  retaining source distance calculation.
- Added antimeridian-safe projection, route bounds and haversine distance
  utilities without mutating source coordinates.
- Added an explicit route schema migration path for legacy local records.
- Added explicit local workout/source deletion behavior, preserving the
  account-free disconnect policy unless the user requests local deletion.
- Added cancellation checks before query, after query and before persistence;
  cancelled imports cannot leave a partial workout write.
- Replaced the point-only detail card with a local vector polyline canvas,
  start/finish markers, fit control and insufficient-point fallback.
- Kept the Create Story action available when route access is denied or absent.
- Chose the local vector fallback because no remote tile provider has passed
  attribution, retention, caching, network-transmission and privacy review.

## Provider limitation

- iOS HealthKit route import is implemented and requires a real workout route
  plus user-granted route read access.
- Android Health Connect workout import remains supported, but route acquisition
  is not exposed by the current native module; the app therefore preserves the
  honest no-route state on Android until that provider capability is approved
  and implemented. Health Connect route reads additionally require foreground
  consent for third-party session routes, so this is intentionally not treated
  as a silent background capability.

## Verification

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Route and full automated tests: passing.
- Lifecycle, migration and cancellation tests: passing.
- iOS simulator native build: passed with Xcode 27.2 (incremental build).
- Android debug build: passed offline.

## Lifecycle behavior

- Route points are persisted only as part of the validated workout record.
- A failed validation prevents the route-bearing workout from being written.
- Removing a workout removes its embedded route from local storage with it.
- Disconnecting a provider does not delete existing local workouts; deletion is
  an explicit local data action and never sends coordinates to a server.
