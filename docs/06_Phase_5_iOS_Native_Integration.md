# KUUVA --- Phase 5: iOS Native Integration

**Document type:** Phase implementation guide\
**Product:** KUUVA\
**Phase:** 5 of 10\
**Status:** Ready for implementation\
**Platform focus:** iOS\
**Native technology:** Swift + Apple HealthKit\
**Primary outcome:** Import completed workouts from Apple Health into
KUUVA and map them into the shared Workout model.

------------------------------------------------------------------------

## 1. Phase objective

Implement KUUVA's first real health-data integration on iOS using Apple
HealthKit.

The shared React Native application already has a workout experience
backed by fixtures. In this phase, replace the iOS fixture-only workout
source with a native HealthKit integration while keeping the shared
screens, domain model, repositories and creation flow
platform-independent.

At the end of Phase 5:

-   KUUVA can check whether HealthKit is available on the current iOS
    device.
-   KUUVA can request the minimum required HealthKit read permissions.
-   KUUVA can query completed workout records.
-   KUUVA can read supported workout metrics when available and
    authorized.
-   HealthKit records are mapped into the shared normalized `Workout`
    model.
-   Imported workouts appear in the existing workout library and detail
    screens.
-   Permission, empty, unavailable, incomplete-data and query-error
    states are handled.
-   Imported data is persisted locally and refresh/synchronization does
    not create uncontrolled duplicates.
-   Native implementation is isolated behind a stable TypeScript-facing
    interface.
-   The Android build and shared mock-data workflow remain healthy.

**Phase 5 is an iOS integration phase, not an iOS-only rewrite of the
application.**

## 2. Source requirements and product boundaries

This phase follows the KUUVA Master Development Blueprint:

-   Use HealthKit through a native Swift module.
-   Request only the read permissions required for supported workout
    features.
-   Read workout records and associated metrics where available and
    authorized.
-   Read route data only when the user grants the relevant permission
    and the source contains route information.
-   Handle denied, restricted, unavailable and revoked permissions.
-   Do not assume every workout has every metric.
-   Map provider records into the provider-independent internal workout
    model.
-   Keep native permission logic out of shared UI components.
-   Keep the MVP local-first. Do not upload health records to a KUUVA
    server.
-   Maintain both iOS and Android builds throughout development.

The initial MVP is focused on completed workouts and static graphics.
Route maps and richer route styling are planned for a later stage in the
master blueprint. Keep route support isolated and extensible, but do not
let route rendering or animated route features block this phase.

## 3. Scope

### 3.1 Included

-   HealthKit capability and availability checks.
-   Required iOS HealthKit entitlement and usage-description
    configuration.
-   Native Swift module or native module implementation compatible with
    the project's Expo/RN setup.
-   TypeScript-facing shared health-source contract.
-   Just-in-time HealthKit read authorization request.
-   Workout record queries.
-   Supported metric queries for workout details.
-   Mapping from HealthKit types and units to the shared Workout model.
-   Local persistence through the existing repository/database layer.
-   Initial import and refresh behavior.
-   Duplicate-safe upsert behavior using source identifiers and matching
    attributes.
-   Loading, empty, unavailable, restricted, partial-data and error
    states.
-   Permission and app-resume status refresh behavior.
-   Native, mapper, repository and workflow tests.
-   Real-device validation.

### 3.2 Excluded

-   Android Health Connect implementation. That is Phase 6.
-   Strava integration.
-   Workout recording or live GPS tracking.
-   Training plans, coaching or health dashboards.
-   Mandatory account creation or backend upload.
-   Animated video and route animation.
-   Full route-map presentation. Route access can be designed as a later
    extension.
-   Broad access to unrelated HealthKit categories.
-   Any assumption that KUUVA can determine a user's exact
    read-permission choice from HealthKit.

## 4. Prerequisites

Before starting:

-   Phase 0 through Phase 4 are complete.
-   The iOS development build works.
-   Xcode and the required signing configuration are available.
-   The app has a stable shared `Workout` model and repository
    interface.
-   The workout list and workout detail screens work with fixtures.
-   Local persistence and migration conventions are established.
-   The shared integration contract can represent provider availability,
    permission request outcomes, query results and errors.
-   The team has reviewed Apple's current HealthKit documentation and
    App Store requirements.

HealthKit must be tested on a real iPhone. Simulator-based tests are
useful for portions of the workflow but are not sufficient proof of real
health-data access.

## 5. Architecture

### 5.1 Integration boundary

The shared application must depend on a TypeScript interface, not on
HealthKit APIs.

``` text
Shared React Native UI
        |
        v
Shared use cases / connection coordinator
        |
        v
Health data source interface (TypeScript)
        |
        v
iOS HealthKit adapter (native module bridge)
        |
        v
Swift HealthKit service
        |
        v
Apple HealthKit
```

The shared repository receives normalized KUUVA `Workout` objects.
HealthKit-specific types, quantities, authorization details and query
objects must remain inside the native integration boundary.

### 5.2 Suggested modules

Adapt names to the repository conventions already established.

``` text
src/
├── integrations/
│   └── health/
│       ├── health-data-source.ts
│       ├── health-source-types.ts
│       └── platform/
│           ├── health-data-source.ios.ts
│           └── health-data-source.android.ts
│
├── features/
│   └── connections/
│       ├── connection-coordinator.ts
│       ├── connection-state.ts
│       └── use-health-connection.ts
│
├── data/
│   ├── mappers/
│   │   └── healthkit-workout-mapper.ts
│   └── repositories/
│       └── workout-repository.ts
│
└── domain/
    └── models/
        └── workout.ts

modules/
└── healthkit/
    ├── ios/
    │   ├── HealthKitModule.swift
    │   └── HealthKitService.swift
    └── src/
        └── index.ts
```

The exact native module packaging depends on the Expo/RN architecture
selected in Phase 0. Use a maintained compatible library if it meets the
requirements; otherwise create a small native module. Do not add a
dependency without checking maintenance, licensing, React Native
compatibility and Expo development-build compatibility.

## 6. Shared TypeScript contract

Finalize a provider-neutral contract before implementing the Swift
service.

Example shape:

``` ts
export type HealthProvider = 'apple_health' | 'health_connect';

export type HealthAvailability =
  | 'available'
  | 'unavailable'
  | 'restricted'
  | 'unsupported';

export type HealthPermissionRequestResult =
  | { status: 'request_completed' }
  | { status: 'unavailable' }
  | { status: 'restricted' }
  | { status: 'failed'; code: string; message?: string };

export interface WorkoutQueryOptions {
  startDate?: string;
  endDate?: string;
  limit?: number;
  cursor?: string | null;
}

export interface HealthWorkoutPage {
  workouts: Workout[];
  nextCursor?: string | null;
  hasMore: boolean;
}

export interface HealthDataSource {
  getAvailability(): Promise<HealthAvailability>;
  requestWorkoutReadAccess(): Promise<HealthPermissionRequestResult>;
  queryWorkouts(options: WorkoutQueryOptions): Promise<HealthWorkoutPage>;
}
```

This is an illustrative contract. Align it with the existing repository
and pagination/synchronization design rather than creating a parallel
set of types.

Important: HealthKit has a privacy behavior that affects this contract.
For read access, an app generally cannot reliably distinguish "the user
denied read access" from "there are no readable records." A successful
authorization request call does not prove that read access was granted.
Do not create a UI state that claims HealthKit explicitly confirmed read
permission. Use neutral language such as "Access request completed" and
distinguish an empty query from an API/query failure.

If the shared app needs a connection status, model what KUUVA can
actually observe. Do not invent a `readPermissionGranted` boolean based
on an authorization request completing.

## 7. HealthKit configuration

### 7.1 Capability and entitlement

-   Enable the HealthKit capability for the iOS app target.
-   Confirm the required HealthKit entitlement is present in the signed
    app.
-   Confirm development and distribution signing configurations are
    correct.
-   Verify the capability is retained across clean prebuilds/native
    project generation.
-   Document any Expo config plugin or app configuration needed to
    preserve native settings.

Do not treat a successful compile as proof that the signed app has the
required entitlement.

### 7.2 Usage descriptions

Add a clear `NSHealthShareUsageDescription` to the app's `Info.plist`
through the project's source-of-truth configuration.

The message should explain that KUUVA reads completed workouts and
relevant workout metrics so the user can create visual workout stories.

Do not add write-permission descriptions or request HealthKit write
access unless a future, explicitly approved feature needs it.

### 7.3 Runtime availability

Before attempting authorization or queries:

-   Check whether HealthKit is available on the current device.
-   Return a typed unavailable/unsupported state when it is not.
-   Avoid calling HealthKit APIs on unsupported devices.
-   Do not assume that every iOS device has the same hardware or data
    sources.

## 8. Permission and privacy flow

### 8.1 Just-in-time request

Request HealthKit access when the user chooses to connect Apple Health
or reaches a feature that needs workout data.

Suggested user flow:

1.  User taps **Connect Apple Health**.
2.  KUUVA explains that it reads completed workouts and supported
    metrics to create workout graphics.
3.  User continues to the native HealthKit authorization sheet.
4.  KUUVA requests only the read types needed for the supported workout
    experience.
5.  KUUVA reports that the request flow completed, then queries
    available workout data.
6.  KUUVA displays workouts or a useful empty state.

Do not block the user from exploring the app if they decline or have no
readable workouts.

### 8.2 Minimum required data types

Create a documented list of the HealthKit object types and quantity
types needed by the currently supported workout features.

Likely categories to evaluate include:

-   Workout records (`HKWorkout`).
-   Active energy burned, when used by supported templates.
-   Heart-rate samples, when used by supported workout
    details/templates.
-   Distance quantities appropriate to the supported activity types.
-   Swimming distance or other activity-specific metrics only if the
    product supports them.

Do not request every possible HealthKit type pre-emptively. Request a
type only when a shipped KUUVA feature needs it.

### 8.3 Read authorization limitation

HealthKit protects read-permission privacy. KUUVA should not assume it
can inspect a definitive per-type "read granted" status.

Implementation rules:

-   Do not infer read permission from `authorizationStatus(for:)`; that
    API's authorization status is not a reliable read-access grant
    indicator.
-   Do not interpret an empty query as proof that the user denied
    access.
-   Do not show a false "permission denied" message when the result may
    simply be no matching records.
-   Treat a completed authorization request and the result of a
    subsequent query as separate events.
-   Use clear, neutral copy when no workouts are returned.
-   Handle genuine API errors separately from empty results.

### 8.4 Revocation and settings changes

-   Refresh observable HealthKit availability and connection information
    when the app returns to the foreground.
-   Handle queries that no longer return previously visible records.
-   Do not assume previously imported data will remain readable forever.
-   Provide a way to disconnect the source from KUUVA and explain what
    happens to locally imported records.
-   Do not delete local workout history silently when access changes.
-   If the user chooses to remove imported data, execute the documented
    local deletion behavior.

### 8.5 Data minimization

-   Keep imported workout data local.
-   Do not log raw workout payloads, precise routes, health samples or
    personal identifiers.
-   Do not send HealthKit data to analytics or crash-reporting services.
-   Store only fields required by KUUVA features.
-   Keep source identifiers only where required for traceability and
    duplicate-safe updates.
-   Do not request HealthKit write access in this phase.

## 9. Workout querying

### 9.1 Initial import

Implement a bounded initial query rather than an uncontrolled
full-history import.

The initial history window is a product decision. Make it configurable
and document the chosen default. Do not silently hard-code an unlimited
history scan.

The query should:

-   Fetch completed workout records in the supported date range.
-   Sort consistently, normally newest first for the library experience.
-   Support a page size or bounded result set.
-   Return stable source identifiers where available.
-   Map each result to the shared model.
-   Persist results using an idempotent upsert strategy.

### 9.2 Refresh and incremental synchronization

Design refresh so it does not repeatedly insert duplicate records.

-   Use stable HealthKit workout UUIDs as source identifiers where
    available.
-   Store the last successful synchronization boundary or query anchor
    using the project's persistence conventions.
-   Consider HealthKit anchored queries for incremental change tracking
    when appropriate.
-   Handle additions and deletions/changes exposed by the selected query
    approach.
-   Do not advance a synchronization cursor or anchor until the
    corresponding local persistence operation succeeds.
-   Make refresh safe to retry after interruption.
-   Avoid running overlapping import operations.

If an anchored query is selected, encapsulate anchor serialization and
lifecycle inside the native integration or a clearly defined adapter
boundary. Do not leak opaque HealthKit anchor objects into UI state.

### 9.3 Date and timezone handling

-   Preserve the workout's original start and end timestamps.
-   Normalize instants consistently for the shared model.
-   Preserve timezone context required for user-facing display.
-   Avoid changing the workout date when the device timezone changes.
-   Test workouts that cross midnight and daylight-saving transitions.

### 9.4 Query performance

-   Use bounded queries and pagination/anchored synchronization as
    appropriate.
-   Avoid fetching every heart-rate sample for every workout during the
    initial list import.
-   Fetch detailed metrics when needed for a selected workout or a
    supported template.
-   Keep expensive queries off the UI thread.
-   Handle cancellation or app interruption where supported.

## 10. HealthKit-to-KUUVA mapping

### 10.1 Mapping principles

-   Keep the shared `Workout` model provider-independent.
-   Preserve the HealthKit workout UUID as `sourceWorkoutId`.
-   Set `source` to `apple_health`.
-   Map supported activity types to KUUVA's normalized activity
    categories.
-   Keep unsupported or unmapped activity types distinguishable. Do not
    silently label an unknown activity as running or cycling.
-   Keep unavailable metrics null.
-   Distinguish source-provided values from KUUVA-derived values.
-   Preserve the source's start/end timing and duration semantics.
-   Store only minimal source metadata needed for traceability.

### 10.2 Units

Normalize into the units established in the master blueprint:

  -----------------------------------------------------------------------
  Value                               Internal unit
  ----------------------------------- -----------------------------------
  Distance                            Meters

  Duration                            Seconds

  Energy                              Kilocalories

  Heart rate                          Beats per minute

  Elevation gain                      Meters

  Timestamps                          Consistent UTC representation with
                                      display timezone context
  -----------------------------------------------------------------------

Use HealthKit quantity/unit APIs rather than assuming a device's display
preference or a raw quantity's unit.

### 10.3 Activity mapping

Create and test a centralized mapping table from `HKWorkoutActivityType`
to KUUVA activity types.

Requirements:

-   Explicit mappings for supported activities.
-   A deliberate fallback for unknown/unsupported types.
-   Tests for every mapping.
-   No string matching against localized activity names.
-   Do not assume every activity provides distance or pace.

### 10.4 Optional metrics

Map metrics only when they are present and meaningful:

-   Distance.
-   Active energy.
-   Total energy, if used by the product.
-   Average heart rate.
-   Maximum heart rate.
-   Elevation gain.
-   Average pace or speed when valid for that activity.

Do not display zero for missing values. Do not derive pace from invalid
or zero distance. Ensure calculations use consistent duration and
distance definitions.

### 10.5 Heart-rate aggregation

If KUUVA needs average or maximum heart rate:

-   Query the relevant heart-rate samples associated with the workout
    interval or workout association.
-   Use HealthKit statistics APIs where appropriate.
-   Define whether values represent the full workout interval or only
    available samples.
-   Keep values null when no usable samples exist.
-   Avoid implying that the sample coverage is complete when it is not.
-   Do not fetch or persist detailed heart-rate time series unless a
    current feature needs them.

### 10.6 Route data

The master blueprint allows route reads only when the relevant
permission is granted and the source contains route information. Route
presentation is planned after the initial static-image MVP.

For this phase:

-   Keep route access behind an optional, isolated capability.
-   Do not request route access merely to complete basic workout import.
-   Do not make route availability a requirement for importing a
    workout.
-   If route reading is implemented now for a concrete approved
    requirement, use the appropriate HealthKit route query APIs, handle
    missing route objects and authorization limitations, and keep
    precise coordinates out of logs.
-   Otherwise defer route query implementation to the later route-map
    work and keep the normalized model capable of representing an
    optional route reference.

## 11. Native-to-TypeScript data transfer

Define a stable, serializable payload between Swift and TypeScript.

Requirements:

-   Use ISO-8601 timestamps or the established shared date
    representation.
-   Use numeric normalized values with documented units.
-   Represent missing metrics as `null`, not fabricated defaults.
-   Include source ID and source name.
-   Avoid sending raw HealthKit objects across the bridge.
-   Avoid sending large sample arrays when only aggregate metrics are
    required.
-   Validate bridge payloads at the TypeScript boundary with the
    project's schema-validation approach.
-   Return structured error codes rather than relying on
    platform-specific error strings.

Example illustrative payload:

``` ts
interface AppleHealthWorkoutPayload {
  sourceWorkoutId: string;
  activityType: string;
  startDate: string;
  endDate: string | null;
  durationSeconds: number;
  distanceMeters: number | null;
  activeEnergyKcal: number | null;
  totalEnergyKcal: number | null;
  averageHeartRateBpm: number | null;
  maxHeartRateBpm: number | null;
  elevationGainMeters: number | null;
}
```

This payload is a bridge DTO, not a replacement for the domain `Workout`
model.

## 12. Repository integration and deduplication

The native module should not write directly into UI state or bypass the
shared repository.

Recommended flow:

1.  Shared use case requests a page of HealthKit workout DTOs.
2.  TypeScript validates and maps DTOs to domain workouts.
3.  Shared repository performs idempotent upserts.
4.  Local database transaction completes.
5.  Shared query/cache state is invalidated or refreshed.
6.  Existing workout list and detail screens display the imported
    records.

Deduplication rules:

-   Prefer provider + source workout UUID as the stable unique key.
-   Preserve source attribution.
-   If another provider later supplies the same physical workout, do not
    silently merge records.
-   Use matching attributes such as start time, duration, activity type
    and distance only as a secondary duplicate candidate strategy.
-   Keep uncertain matches separate or flag them for product-level
    resolution.
-   Ensure re-running the same import does not create duplicate rows.

## 13. Connection and import UI states

Keep the UI consistent with the existing KUUVA minimal light design.

Required states:

### Not connected / not requested

-   Explain what connecting Apple Health enables.
-   Provide a clear Connect Apple Health action.
-   Do not show fake connected status or sample records as real imported
    data.

### Request in progress

-   Prevent accidental duplicate taps.
-   Show a concise progress state.
-   Handle app interruption.

### Request flow completed

-   Do not label this state "permission granted" unless the platform
    actually provides that information.
-   Proceed to query available workouts.

### Workouts found

-   Show imported records in the existing workout library.
-   Preserve the existing sort and grouping behavior.
-   Keep source attribution available in details or connection settings.

### No workouts returned

-   Explain that no readable workouts were found for the selected import
    window.
-   Suggest checking that workouts exist in Apple Health and that KUUVA
    has access.
-   Do not state that the user denied access.

### HealthKit unavailable or restricted

-   Explain that Apple Health data cannot be accessed on this device or
    in the current device configuration.
-   Keep the rest of KUUVA usable.

### Query or import failure

-   Show an actionable error and retry.
-   Preserve existing local workout records.
-   Do not discard editor projects or exports.

### Access changed / app resumed

-   Refresh observable connection state.
-   Re-query only according to the synchronization policy.
-   Do not silently delete local data.

## 14. Error model

Define stable error codes for at least:

-   `HEALTHKIT_UNAVAILABLE`
-   `HEALTHKIT_RESTRICTED`
-   `HEALTHKIT_CONFIGURATION_INVALID`
-   `HEALTHKIT_AUTHORIZATION_REQUEST_FAILED`
-   `HEALTHKIT_QUERY_FAILED`
-   `HEALTHKIT_MAPPING_FAILED`
-   `HEALTHKIT_BRIDGE_ERROR`
-   `WORKOUT_PERSISTENCE_FAILED`
-   `WORKOUT_SYNC_INTERRUPTED`

Do not create a definitive `READ_PERMISSION_DENIED` state from an empty
query. HealthKit's read privacy model does not reliably expose that
distinction.

Error messages shown to users should be concise and actionable.
Technical details belong in development diagnostics, with sensitive
health values excluded.

## 15. Implementation sequence

### Task 1 --- Audit the shared integration contract

-   Review the existing health source abstraction.
-   Confirm it supports availability, request flow, workout query,
    pagination and typed errors.
-   Ensure shared UI does not depend on HealthKit-specific states.
-   Update the contract only where required.

**Deliverable:** agreed TypeScript-facing integration contract.

### Task 2 --- Configure HealthKit capability

-   Add the HealthKit capability and entitlement.
-   Add the HealthKit read usage description.
-   Ensure native project generation preserves the settings.
-   Verify development signing and device provisioning.

**Deliverable:** correctly configured signed iOS development build.

### Task 3 --- Implement Swift service

-   Check HealthKit availability.
-   Define the minimum read object and quantity types.
-   Implement the authorization request.
-   Implement workout queries.
-   Return serializable DTOs and structured errors.
-   Keep HealthKit-specific code out of shared UI.

**Deliverable:** native HealthKit service with focused native tests.

### Task 4 --- Expose the native module

-   Bridge Swift methods to TypeScript.
-   Define stable method names and DTOs.
-   Validate bridge errors and unavailable states.
-   Confirm compatibility with the current React Native/Expo
    architecture.

**Deliverable:** callable iOS HealthKit adapter.

### Task 5 --- Implement workout mapping

-   Map workout identifiers, activity types, dates and duration.
-   Map supported metrics and units.
-   Keep missing values null.
-   Add explicit unsupported activity behavior.
-   Validate all bridge payloads.

**Deliverable:** tested HealthKit-to-KUUVA mapper.

### Task 6 --- Implement import and persistence

-   Add bounded initial import.
-   Add idempotent upsert.
-   Store source identifiers.
-   Implement refresh/incremental sync strategy.
-   Ensure synchronization cursor/anchor advances only after persistence
    succeeds.
-   Handle interruptions and retries.

**Deliverable:** reliable local HealthKit import.

### Task 7 --- Connect the shared experience

-   Wire the iOS health source into the shared connection coordinator.
-   Connect the existing workout repository to imported records.
-   Update connection and empty states.
-   Show source attribution where useful.
-   Keep fixture-based development/test mode available.

**Deliverable:** real HealthKit workouts visible in existing KUUVA
screens.

### Task 8 --- Add privacy and lifecycle handling

-   Refresh observable state on app foreground.
-   Handle provider unavailability and query changes.
-   Implement disconnect behavior.
-   Document local data retention/deletion behavior.
-   Review logs and analytics for health-data leakage.

**Deliverable:** privacy-conscious integration lifecycle.

### Task 9 --- Test on device

-   Validate availability and configuration.
-   Request access.
-   Query real workouts.
-   Validate metrics and units.
-   Test no-workout and incomplete-data cases.
-   Test app background/foreground and permission changes.
-   Validate persistence and duplicate-safe refresh.

**Deliverable:** real-device validation evidence.

### Task 10 --- Regression and handoff

-   Run shared tests and iOS native tests.
-   Build both iOS and Android.
-   Verify Android fixture workflow is unchanged.
-   Document the HealthKit implementation and known limitations.
-   Prepare the Phase 6 handoff.

**Deliverable:** Phase 5 completion report.

## 16. Testing plan

### 16.1 Swift/native tests

-   HealthKit unavailable behavior.
-   Restricted/unavailable configuration handling.
-   Authorization request invocation with only required types.
-   Workout query date bounds and sorting.
-   Empty query result.
-   Query failure.
-   Supported and unsupported activity types.
-   Quantity conversion.
-   Optional metric absence.
-   Heart-rate aggregation when implemented.
-   Stable source UUID extraction.
-   DTO serialization.
-   Anchor/cursor persistence if incremental queries are implemented.

### 16.2 TypeScript tests

-   Bridge payload schema validation.
-   HealthKit DTO-to-domain mapping.
-   Null metric handling.
-   Unit normalization.
-   Unsupported activity mapping.
-   Repository upsert idempotency.
-   Retry after interrupted import.
-   Duplicate candidate handling.
-   Connection state transitions.
-   Empty and failure UI states.

### 16.3 Workflow tests

-   Connect Apple Health entry point.
-   Request flow completion.
-   Workout import success.
-   No readable workouts.
-   Provider unavailable.
-   Query failure and retry.
-   Existing local workout history preserved.
-   Workout details populated with available metrics.
-   Creation flow still works with imported workouts.
-   Export flow still works with imported workouts.

### 16.4 Real-device test matrix

Test on physical iPhones with different iOS versions supported by the
project and with varied Apple Health contents.

Include:

-   HealthKit available with workout records.
-   HealthKit available with no matching workouts.
-   Workout with distance and energy.
-   Workout with no distance.
-   Workout with no heart-rate samples.
-   Different supported activity types.
-   Unsupported or unusual activity type.
-   User changes access in iOS Settings/Health.
-   App is backgrounded and resumed during or after import.
-   Repeated refresh.
-   Large workout history within the configured import window.
-   Local database failure or simulated interruption.

Because read authorization is privacy-protected, test the actual
user-visible query outcomes rather than expecting the app to inspect a
definitive read-grant flag.

## 17. Acceptance criteria

-   [ ] HealthKit is accessed only through the native Swift integration.
-   [ ] HealthKit capability and usage description are configured
    correctly.
-   [ ] Only required read data types are requested.
-   [ ] No HealthKit write access is requested.
-   [ ] HealthKit availability is checked before use.
-   [ ] Shared TypeScript contract is provider-neutral.
-   [ ] Workout records can be queried from Apple Health.
-   [ ] Supported workout metrics are read when available.
-   [ ] Missing metrics remain null.
-   [ ] Activity types are mapped through a tested centralized mapping.
-   [ ] Units and timestamps are normalized.
-   [ ] HealthKit source UUID is preserved.
-   [ ] Imported workouts are persisted through the shared repository.
-   [ ] Repeated import does not create duplicate records.
-   [ ] Empty results are not misreported as confirmed permission
    denial.
-   [ ] Permission, availability, query and persistence failures are
    distinct.
-   [ ] Local data is not silently deleted when access changes.
-   [ ] Raw health values and precise routes are not logged.
-   [ ] Existing workout list/detail/create/export flows work with
    imported data.
-   [ ] Android fixture workflow and build remain healthy.
-   [ ] Native and shared tests pass.
-   [ ] Real-device HealthKit validation is complete.
-   [ ] Documentation describes limitations and synchronization
    behavior.

## 18. Risks and implementation notes

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  HealthKit read authorization cannot Do not infer denial from an empty
  be conclusively inspected           query or authorization request
                                      result

  HealthKit records vary by source    Treat metrics as optional and
  and device                          validate mapping

  Different activity types have       Centralize activity mapping and
  different metric availability       activity-specific metric rules

  Large workout history slows initial Use a bounded date window and
  import                              incremental synchronization

  Repeated imports create duplicates  Use HealthKit UUIDs and idempotent
                                      repository upserts

  Native configuration is lost during Keep capability and
  prebuild                            usage-description configuration in
                                      the project's source of truth

  Health data leaks into logs         Redact payloads and prohibit raw
                                      health values/routes in telemetry

  HealthKit behavior differs from     Keep the shared contract
  Android                             provider-neutral and implement
                                      Android separately in Phase 6
  -----------------------------------------------------------------------

## 19. Phase 5 completion handoff

Before starting Phase 6, provide:

1.  HealthKit capability, entitlement and usage-description
    configuration.
2.  Swift service and native bridge contract.
3.  TypeScript-facing provider-neutral interface.
4.  Supported HealthKit types and rationale for each requested type.
5.  Activity-type mapping table.
6.  Metric and unit mapping documentation.
7.  Initial import window and synchronization strategy.
8.  Duplicate-safe persistence behavior.
9.  Permission/privacy limitations and user-facing state behavior.
10. Native and shared test results.
11. Real-device validation results.
12. iOS and Android build status.
13. Known limitations and deferred route work.

## 20. Phase 6 preview

The next phase is **Android Native Integration**.

It will introduce:

-   Native Kotlin Health Connect adapter.
-   Runtime Health Connect availability and provider-status checks.
-   Required record-type permissions.
-   Workout record queries and pagination.
-   Mapping Health Connect records into the same shared `Workout` model.
-   Local persistence and duplicate-safe synchronization.
-   Permission denial, revocation, missing data and provider error
    handling.
-   Android native tests and real-device validation.

The Android integration must implement the same shared TypeScript-facing
contract without copying iOS-specific permission assumptions. Maintain
the shared application and iOS HealthKit workflow while Phase 6 is
developed.

------------------------------------------------------------------------

**End of Phase 5 implementation guide**
