# Phase 5 handoff: iOS HealthKit integration

## Delivered

- Added a provider-neutral TypeScript health-source contract with typed availability, authorization, query, pagination, and stable error states.
- Added a local Expo module at `modules/healthkit` backed by Swift and Apple HealthKit.
- HealthKit requests read access only for completed workouts, active energy, and supported distance quantities. No write access or route permission is requested.
- Added bounded 180-day workout import with a 100-record limit and newest-first ordering.
- Added HealthKit DTO validation and mapping into the shared `Workout` model with normalized meters, seconds, kilocalories, and optional metrics represented as null.
- Added explicit activity mapping with an `other` fallback for unsupported HealthKit activity types.
- Added local duplicate-safe upsert keyed by provider plus source workout UUID.
- Connected onboarding to a real Connect Apple Health action on iOS. Empty results use neutral copy and do not claim permission was denied.
- Added HealthKit availability, entitlement, and `NSHealthShareUsageDescription` configuration through a config plugin.
- Preserved fixture-backed Android behavior and the existing shared workout screens.

## Verification

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Automated tests: 19 passed.
- Expo iOS and Android bundles: passed.
- iOS workspace build with the Swift HealthKit pod: passed.
- Android debug build: passed.

## Known validation boundary

HealthKit data access must be validated on a physical iPhone. The simulator/native build verifies compilation, module registration, entitlement generation, and shared workflow behavior, but cannot prove real Apple Health records or the authorization sheet. Route data, anchored incremental queries, and persistent sync anchors remain intentionally deferred; Phase 5 uses a bounded retry-safe import with source-UUID upserts.
