# KUUVA --- Phase 6: Android Native Integration

**Document type:** Phase implementation guide\
**Product:** KUUVA\
**Phase:** 6 of 10\
**Status:** Ready for implementation\
**Platform focus:** Android\
**Native technology:** Kotlin + Android Health Connect\
**Primary outcome:** Import completed workouts from Health Connect into
KUUVA and map them into the same shared `Workout` model used by iOS.

------------------------------------------------------------------------

## 1. Phase objective

Implement KUUVA's Android health-data integration using Android Health
Connect.

Phase 5 established the provider-neutral integration contract and
implemented Apple HealthKit on iOS. Phase 6 adds the Android native
adapter behind that same shared contract. The goal is not to build a
separate Android product or change the shared workout experience.

At the end of Phase 6:

-   KUUVA can check Health Connect availability and provider status at
    runtime.
-   KUUVA can guide users through any required Health Connect
    installation or availability steps.
-   KUUVA can request only the record-type permissions required by
    supported workout features.
-   KUUVA can query completed workout records using supported Health
    Connect APIs.
-   KUUVA can read supported metrics where available and authorized.
-   Health Connect records are mapped into the existing normalized
    `Workout` model.
-   Imported workouts appear in the existing workout library and detail
    screens.
-   Permission denial, revocation, provider unavailability, missing
    records, incomplete metrics and query errors are handled.
-   Import supports pagination and a safe refresh/synchronization
    strategy.
-   Local persistence is idempotent and duplicate-safe.
-   The shared TypeScript-facing interface remains consistent with the
    iOS HealthKit adapter.
-   iOS HealthKit and both platform builds remain healthy.

**Phase 6 completes the second native data-source foundation.
Cross-platform real-data integration and parity are consolidated in
Phase 7.**

## 2. Source requirements and product boundaries

This phase follows the KUUVA Master Development Blueprint:

-   Use Android Health Connect through a native Kotlin module.
-   Check Health Connect availability and version/support status at
    runtime.
-   Request only the record types required for the feature.
-   Handle installation/availability requirements, permission denial,
    revoked access and provider errors.
-   Use supported read APIs and pagination/synchronization mechanisms.
-   Do not depend on legacy Google Fit APIs as the primary Android
    integration.
-   Map provider records into the provider-independent internal
    `Workout` model.
-   Keep native permission logic out of shared UI components.
-   Keep the MVP local-first. Do not upload health records to a KUUVA
    server.
-   Maintain both iOS and Android builds throughout development.

Do not assume that Health Connect is installed or usable on every
Android device. Availability and provider behavior must be checked at
runtime.

## 3. Scope

### 3.1 Included

-   Health Connect SDK and provider compatibility validation.
-   Runtime availability and provider-status checks.
-   Required Android manifest declarations and permission configuration.
-   Native Kotlin Health Connect adapter.
-   TypeScript-facing implementation of the existing shared
    health-source contract.
-   User-facing availability and installation/update flow where
    required.
-   Permission requests for required record types only.
-   Workout record queries.
-   Supported metric record queries where needed.
-   Mapping to the shared normalized `Workout` model.
-   Pagination and incremental synchronization strategy.
-   Local persistence through the existing shared repository/database.
-   Duplicate-safe upsert behavior.
-   Permission denial, revocation and app-resume handling.
-   Loading, empty, unavailable, restricted, partial-data and error
    states.
-   Native, mapper, repository and workflow tests.
-   Real-device validation across supported Android configurations.

### 3.2 Excluded

-   iOS HealthKit implementation changes except shared contract fixes
    required for parity.
-   Strava integration.
-   Legacy Google Fit as the primary integration.
-   Workout recording or live GPS tracking.
-   Training plans, coaching or health dashboards.
-   Mandatory account creation or backend upload.
-   Animated video and route animation.
-   Full route-map presentation. Route support remains a later product
    capability.
-   Broad access to unrelated Health Connect record types.

## 4. Prerequisites

Before starting:

-   Phase 0 through Phase 5 are complete.
-   The Android development build works.
-   Android Studio, SDK tooling and signing configuration are available.
-   The shared `Workout` model and repository interface are stable.
-   The provider-neutral TypeScript health-source contract is
    implemented.
-   The iOS HealthKit adapter provides a reference implementation for
    shared contract behavior.
-   Local persistence and migration conventions are established.
-   The shared workout list/detail screens work with fixtures and
    iOS-imported data.
-   The team has reviewed current Android Health Connect documentation,
    SDK requirements and Google Play policy requirements.

Validate the Health Connect SDK and supported Android versions against
current official documentation during implementation. Do not freeze
assumptions from an old tutorial or use legacy Google Fit APIs as a
shortcut.

## 5. Architecture

### 5.1 Integration boundary

The shared application depends on a provider-neutral TypeScript
interface. It must not import Health Connect SDK classes.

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
Android Health Connect adapter (native module bridge)
        |
        v
Kotlin Health Connect service
        |
        v
Android Health Connect provider
```

The native module handles provider status, permissions, record queries
and Android-specific behavior. The shared repository receives normalized
KUUVA `Workout` objects.

### 5.2 Suggested modules

Adapt names to the repository conventions.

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
│   │   └── health-connect-workout-mapper.ts
│   └── repositories/
│       └── workout-repository.ts
│
└── domain/
    └── models/
        └── workout.ts

modules/
└── health-connect/
    ├── android/
    │   └── src/main/java/.../
    │       ├── HealthConnectModule.kt
    │       └── HealthConnectService.kt
    └── src/
        └── index.ts
```

The exact native module packaging depends on the Expo/RN architecture
selected in Phase 0. Use a maintained compatible library if it meets
requirements; otherwise create a small native module. Check maintenance,
licensing, Android SDK compatibility and Expo development-build
compatibility before adding dependencies.

## 6. Shared TypeScript contract

Use the same provider-neutral contract established in Phase 5. Do not
create an Android-only API that forces shared screens to understand
Health Connect.

The contract should support:

-   Runtime availability/provider status.
-   Permission request for the required record types.
-   Workout query options and bounded date ranges.
-   Pagination or continuation tokens.
-   Normalized workout DTOs.
-   Typed errors for provider, permission, query and persistence
    failures.

Example illustrative shape:

``` ts
export type HealthAvailability =
  | 'available'
  | 'unavailable'
  | 'restricted'
  | 'unsupported'
  | 'update_required';

export interface HealthDataSource {
  getAvailability(): Promise<HealthAvailability>;
  requestWorkoutReadAccess(): Promise<HealthPermissionRequestResult>;
  queryWorkouts(options: WorkoutQueryOptions): Promise<HealthWorkoutPage>;
}
```

Adapt the shared contract if Phase 5 uses different exact names. Add a
typed availability result for an update/install requirement if the
current contract cannot represent it. Avoid exposing Android-specific
status codes to UI components.

The Android implementation must provide equivalent shared semantics for
successful queries, empty results, permission failures, unavailable
providers and query errors. The underlying operating systems may expose
different permission details, so do not force identical low-level
behavior where the APIs differ.

## 7. Health Connect configuration

### 7.1 SDK and provider compatibility

-   Confirm the supported Health Connect SDK and AndroidX dependencies
    for the project's selected Android toolchain.
-   Check provider availability at runtime using the current supported
    SDK mechanism.
-   Handle cases where Health Connect is unavailable, needs
    installation, or needs an update.
-   Do not assume the provider exists solely because the app compiles.
-   Document the minimum Android/provider requirements selected for the
    release.
-   Keep compatibility checks centralized in the native adapter.

The app must not crash or show a fake connected state when Health
Connect is unavailable.

### 7.2 Manifest and permission declarations

-   Declare only the Health Connect permissions needed for the supported
    workout features.
-   Ensure manifest declarations match the permission types requested at
    runtime.
-   Add any required Health Connect rationale or permission-usage
    configuration required by the current SDK and Google Play policy.
-   Keep manifest configuration in the source-controlled Android
    project/configuration.
-   Validate the merged release manifest, not only the source manifest.
-   Do not request write permissions in this phase.

The exact permission declarations depend on the record types actually
implemented. Confirm them against current official documentation before
release.

### 7.3 Provider status

Implement a clear native status mapping for:

-   Available.
-   Not installed or unavailable.
-   Update required.
-   Unsupported Android/provider configuration.
-   Restricted or otherwise unable to proceed.
-   Unexpected provider error.

Return a typed result to TypeScript. Keep raw SDK status values inside
Kotlin.

## 8. Permission flow

### 8.1 Just-in-time request

Request Health Connect access when the user chooses to connect Android
health data or reaches a feature that needs it.

Suggested user flow:

1.  User taps **Connect Health Connect**.
2.  KUUVA explains that it reads completed workouts and selected metrics
    to create workout graphics.
3.  KUUVA checks provider availability.
4.  If installation or update is required, show the supported next step.
5.  KUUVA requests only the required read permissions.
6.  User reviews and responds to the Health Connect permission UI.
7.  KUUVA re-checks granted permissions using the supported API.
8.  KUUVA queries available workouts.
9.  KUUVA displays imported records or an appropriate empty state.

Do not request permissions at first app launch merely because the
platform is Android.

### 8.2 Minimum record types

Create a documented mapping from each KUUVA feature to the Health
Connect record types it needs.

Evaluate only the record types required by current supported features,
such as:

-   Exercise session/workout records.
-   Distance records where required.
-   Active energy burned where required.
-   Heart-rate records where required.
-   Elevation or other activity-specific metrics only if a shipped
    feature uses them.

Do not request every available Health Connect record type pre-emptively.

### 8.3 Permission verification

Unlike HealthKit's read-permission behavior, Health Connect provides
APIs to inspect granted permissions for the app.

Requirements:

-   Query current granted permissions through the supported SDK.
-   Do not rely only on the result of the permission request activity.
-   Verify the permissions needed by the query before attempting it.
-   Handle partial permission grants.
-   Do not treat permission to read one record type as permission to
    read all workout metrics.
-   Re-check permission state when the app returns to the foreground.
-   Handle permissions revoked in Health Connect settings.

### 8.4 Denial and partial access

-   If a required workout permission is denied, explain which feature
    cannot work and offer a retry or settings path where supported.
-   If optional metric permissions are denied, still import the workout
    with missing metrics.
-   Do not block the entire KUUVA experience because an optional metric
    is unavailable.
-   Do not display zeros for inaccessible or missing data.
-   Preserve already imported local records according to the documented
    retention policy.

## 9. Workout querying

### 9.1 Initial import

Implement a bounded initial import window. The exact history window is a
product decision and should match the iOS strategy where practical.

The query should:

-   Fetch completed workout/exercise-session records in the supported
    date range.
-   Sort consistently, normally newest first for the library.
-   Use the Health Connect SDK's supported read APIs.
-   Support pagination for large result sets.
-   Preserve stable record identifiers and source metadata where
    available.
-   Map records into the shared model.
-   Persist through idempotent upserts.

Do not assume a single query returns the complete workout history.

### 9.2 Pagination

-   Use the SDK's supported page token or continuation mechanism.
-   Keep page tokens within the data-source adapter.
-   Do not expose provider-specific token structures to UI components.
-   Ensure a failed page can be retried safely.
-   Avoid persisting partial synchronization state as though the full
    import completed.
-   Prevent overlapping pagination/import operations.

### 9.3 Incremental synchronization

Choose and document a supported refresh strategy based on Health
Connect's current APIs.

-   Use a bounded time window or supported change-tracking mechanism
    where appropriate.
-   Store the last successful sync boundary or token using the existing
    persistence conventions.
-   Handle inserted, updated and deleted records if the selected API
    exposes those changes.
-   Do not advance a cursor/token until the corresponding local
    persistence succeeds.
-   Make refresh safe to retry after interruption.
-   Re-check permissions before each operation.
-   Avoid overlapping sync jobs.

If the selected SDK provides change tokens, encapsulate their creation,
persistence and invalidation in the native adapter or a clearly defined
repository boundary. Do not expose opaque SDK objects to the shared UI.

### 9.4 Date and timezone handling

-   Preserve the source workout start and end instants.
-   Normalize timestamps to the shared model's established
    representation.
-   Preserve timezone context needed for display.
-   Avoid changing workout dates when the device timezone changes.
-   Test workouts crossing midnight and daylight-saving transitions.

### 9.5 Query performance

-   Avoid requesting every metric record for every workout during
    initial library import.
-   Fetch detailed metrics only when needed for a selected workout or
    supported template.
-   Use bounded queries and pagination.
-   Keep expensive work off the UI thread.
-   Handle provider errors and interruption without corrupting local
    data.

## 10. Health Connect-to-KUUVA mapping

### 10.1 Mapping principles

-   Use the shared provider-independent `Workout` model.
-   Set `source` to `health_connect`.
-   Preserve the Health Connect record identifier as `sourceWorkoutId`
    where available.
-   Map exercise/activity types through a centralized mapping.
-   Keep unsupported types distinguishable.
-   Preserve source timing and duration semantics.
-   Keep unavailable metrics null.
-   Distinguish source-provided values from KUUVA-derived values.
-   Retain only minimal source metadata needed for traceability.

### 10.2 Units

Normalize using the master blueprint's internal units:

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

Use Health Connect's typed units and records. Do not assume the device's
preferred display unit is the stored value.

### 10.3 Activity mapping

Create a centralized mapping from Health Connect exercise types to KUUVA
activity types.

Requirements:

-   Explicit mapping for supported activity types.
-   Deliberate fallback for unknown/unsupported values.
-   Tests for every supported mapping.
-   No reliance on localized display names.
-   Do not assume every activity has distance, pace or energy.

### 10.4 Optional metrics

Map only when present, permitted and meaningful:

-   Distance.
-   Active energy.
-   Total energy if the selected record/API supports it and KUUVA uses
    it.
-   Average and maximum heart rate when valid data is available.
-   Elevation gain where supported and useful.
-   Average pace or speed when valid for the activity.

Keep missing or inaccessible values null. Do not derive pace from zero
or invalid distance. Ensure calculations use consistent duration and
distance semantics.

### 10.5 Metric record association

Health Connect may represent workout sessions and associated metrics as
separate records. Define how records are associated with a workout
interval/session.

-   Use the SDK's supported time-range and metadata filters.
-   Avoid associating unrelated records from another activity in the
    same time window.
-   Define aggregation rules for average/max heart rate and energy.
-   Document whether metric coverage spans the full workout or only
    available samples.
-   Do not imply complete measurement coverage when records are partial.
-   Avoid importing detailed time series unless a current KUUVA feature
    needs them.

### 10.6 Route data

Route support is a later product capability in the master blueprint.

For this phase:

-   Do not make route data a requirement for importing a workout.
-   Do not request route permissions just to complete the basic workout
    experience.
-   Keep the shared model capable of representing an optional route
    reference.
-   If a specific approved requirement justifies route reads now,
    isolate them behind an optional capability and use current Health
    Connect route APIs and permissions.
-   Never log precise coordinates.

## 11. Native-to-TypeScript data transfer

Define a stable serializable DTO between Kotlin and TypeScript.

Requirements:

-   Use ISO-8601 timestamps or the shared date representation.
-   Use normalized numeric values with documented units.
-   Represent missing metrics as `null`.
-   Include provider record ID and source name.
-   Do not pass Health Connect SDK objects across the bridge.
-   Avoid sending large metric sample arrays when aggregate values are
    enough.
-   Validate all bridge payloads at the TypeScript boundary.
-   Return structured error codes, not raw platform exception text.

Example illustrative payload:

``` ts
interface HealthConnectWorkoutPayload {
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

This bridge DTO is not a replacement for the domain `Workout` model.

## 12. Repository integration and deduplication

The native module must not write directly into UI state or bypass the
shared repository.

Recommended flow:

1.  Shared use case requests a page from the Health Connect adapter.
2.  Kotlin queries records and returns serializable DTOs.
3.  TypeScript validates and maps DTOs to domain workouts.
4.  Shared repository performs idempotent upserts.
5.  Local database transaction completes.
6.  Shared query/cache state is invalidated or refreshed.
7.  Existing workout list and detail screens display imported records.

Deduplication rules:

-   Prefer provider + Health Connect record ID as the stable unique key.
-   Preserve source attribution.
-   Do not silently merge a Health Connect workout with an Apple Health
    workout.
-   Use start time, duration, activity type and distance only as
    secondary duplicate candidates.
-   Keep uncertain matches separate or flag them for product-level
    resolution.
-   Ensure repeated import does not create duplicate rows.

## 13. Connection and import UI states

Use the existing KUUVA minimal light design. Keep provider-specific
technical details out of the main UI.

Required states:

### Not connected / not requested

-   Explain what connecting Health Connect enables.
-   Provide a clear Connect Health Connect action.
-   Do not show fake connected status or sample workouts as imported
    records.

### Provider unavailable / installation required

-   Explain that Health Connect is not currently available.
-   Provide the supported install/update action when the platform
    exposes one.
-   Re-check provider status after the user returns to KUUVA.

### Permission request in progress

-   Prevent duplicate requests.
-   Show a concise progress state.
-   Handle app interruption.

### Permissions granted

-   Verify the required record-type permissions through the supported
    API.
-   Proceed to query workouts.
-   Do not assume optional metric permissions were also granted.

### Required permission denied

-   Explain that workout import needs the relevant permission.
-   Offer a retry or settings route where supported.
-   Keep other KUUVA features usable.

### Partial permission

-   Import workouts using the granted data types.
-   Keep unavailable optional metrics null.
-   Explain missing metrics only where it helps the user understand the
    workout.

### Workouts found

-   Show imported records in the existing workout library.
-   Preserve current sorting/grouping behavior.
-   Keep source attribution available where useful.

### No workouts returned

-   Explain that no readable workouts were found in the selected import
    window.
-   Suggest checking that workout records exist in Health Connect and
    that KUUVA has the required access.
-   Do not treat this as a provider failure.

### Query/import failure

-   Show an actionable error and retry.
-   Preserve existing local records.
-   Do not discard editor projects or exports.

### App resumed / access changed

-   Re-check provider status and current permissions.
-   Handle revoked access and changed record visibility.
-   Do not silently delete local workout data.

## 14. Error model

Use stable shared error codes where possible, with Android-specific
details contained inside the adapter.

Suggested codes:

-   `HEALTH_CONNECT_UNAVAILABLE`
-   `HEALTH_CONNECT_INSTALL_REQUIRED`
-   `HEALTH_CONNECT_UPDATE_REQUIRED`
-   `HEALTH_CONNECT_UNSUPPORTED`
-   `HEALTH_CONNECT_PERMISSION_DENIED`
-   `HEALTH_CONNECT_PERMISSION_REVOKED`
-   `HEALTH_CONNECT_QUERY_FAILED`
-   `HEALTH_CONNECT_PAGINATION_FAILED`
-   `HEALTH_CONNECT_MAPPING_FAILED`
-   `HEALTH_CONNECT_BRIDGE_ERROR`
-   `WORKOUT_PERSISTENCE_FAILED`
-   `WORKOUT_SYNC_INTERRUPTED`

Distinguish missing optional metric permission from failure to query the
required workout record type.

User-facing errors should be concise and actionable. Technical
diagnostics must not include raw health data or precise routes.

## 15. Implementation sequence

### Task 1 --- Audit the shared contract and iOS implementation

-   Review the Phase 5 TypeScript-facing interface.
-   Confirm Android can implement it without adding Health Connect types
    to shared code.
-   Identify legitimate platform-specific differences.
-   Keep shared state semantics consistent.

**Deliverable:** agreed shared health-source contract.

### Task 2 --- Validate Android SDK and provider requirements

-   Confirm current Health Connect SDK and AndroidX dependency versions.
-   Confirm provider availability checks and supported Android versions.
-   Confirm installation/update behavior.
-   Review current record types, permission names and policy
    requirements.
-   Document chosen minimum support.

**Deliverable:** Android compatibility and dependency decision.

### Task 3 --- Configure manifest and app integration

-   Add required manifest permission declarations.
-   Add required rationale/configuration for the selected SDK and
    current policy.
-   Verify merged debug and release manifests.
-   Confirm settings survive the project's build/prebuild process.
-   Build and install the Android development app.

**Deliverable:** correctly configured Android development build.

### Task 4 --- Implement Kotlin service

-   Check Health Connect provider status.
-   Request required permissions.
-   Query current granted permissions.
-   Query workout/exercise-session records.
-   Implement pagination.
-   Return serializable DTOs and structured errors.
-   Keep SDK classes inside Kotlin.

**Deliverable:** native Health Connect service with focused tests.

### Task 5 --- Expose the native module

-   Bridge methods to TypeScript.
-   Implement the existing shared health-source contract.
-   Normalize provider status and error results.
-   Validate compatibility with the current React Native/Expo
    architecture.

**Deliverable:** callable Android Health Connect adapter.

### Task 6 --- Implement workout mapping

-   Map record IDs, exercise types, dates and duration.
-   Map supported metrics and units.
-   Associate metric records with the correct workout.
-   Keep missing values null.
-   Add explicit unsupported activity behavior.
-   Validate all bridge payloads.

**Deliverable:** tested Health Connect-to-KUUVA mapper.

### Task 7 --- Implement import and persistence

-   Add bounded initial import.
-   Implement pagination.
-   Add idempotent upsert.
-   Store source identifiers.
-   Implement the selected refresh/incremental sync strategy.
-   Ensure tokens/boundaries advance only after persistence succeeds.
-   Handle interruption and retry.

**Deliverable:** reliable local Health Connect import.

### Task 8 --- Connect the shared experience

-   Wire Android health source into the shared connection coordinator.
-   Connect the existing repository to imported records.
-   Add provider unavailable, installation, permission and empty states.
-   Keep source attribution available.
-   Keep fixture mode for deterministic development/tests.

**Deliverable:** real Health Connect workouts visible in existing KUUVA
screens.

### Task 9 --- Add lifecycle and privacy handling

-   Re-check provider status and permissions on app foreground.
-   Handle revocation and provider update/unavailability.
-   Implement disconnect behavior.
-   Document local data retention/deletion behavior.
-   Review logs and analytics for health-data leakage.

**Deliverable:** privacy-conscious Android integration lifecycle.

### Task 10 --- Test on real Android devices

-   Validate provider availability and install/update flows.
-   Request required permissions.
-   Query real workout records.
-   Validate pagination and metrics.
-   Test partial permission grants and denial.
-   Test revocation and app resume.
-   Validate persistence and duplicate-safe refresh.

**Deliverable:** real-device validation evidence.

### Task 11 --- Regression and handoff

-   Run shared and Android native tests.
-   Build both Android and iOS.
-   Verify the iOS HealthKit workflow remains unchanged.
-   Document implementation and known limitations.
-   Prepare Phase 7 handoff.

**Deliverable:** Phase 6 completion report.

## 16. Testing plan

### 16.1 Kotlin/native tests

-   Provider available/unavailable/update-required behavior.
-   Unsupported provider configuration.
-   Required permission request.
-   Granted permission verification.
-   Denied and partial permission behavior.
-   Workout query filters and sorting.
-   Empty query result.
-   Query failure.
-   Pagination and retry.
-   Supported and unsupported exercise types.
-   Unit conversion.
-   Optional metric absence.
-   Metric-to-session association.
-   Stable record ID extraction.
-   DTO serialization.
-   Change-token or sync-boundary lifecycle if implemented.

### 16.2 TypeScript tests

-   Bridge payload schema validation.
-   Health Connect DTO-to-domain mapping.
-   Null metric handling.
-   Unit normalization.
-   Activity mapping.
-   Repository upsert idempotency.
-   Pagination coordination.
-   Retry after interrupted import.
-   Duplicate candidate handling.
-   Connection state transitions.
-   Provider unavailable/install/update UI states.
-   Permission denial/revocation and empty states.

### 16.3 Workflow tests

-   Connect Health Connect entry point.
-   Provider unavailable/install/update route.
-   Permission request and grant.
-   Required permission denied.
-   Partial optional metric permissions.
-   Workout import success.
-   No workouts found.
-   Query failure and retry.
-   Existing local workout history preserved.
-   Workout details populated with available metrics.
-   Creation and static export still work with imported workouts.
-   iOS HealthKit workflow remains unchanged.

### 16.4 Real-device test matrix

Test on physical Android devices across the supported Android/provider
configurations.

Include:

-   Health Connect available and up to date.
-   Health Connect installation required or unavailable where
    applicable.
-   Provider update required.
-   Workout records present.
-   No matching workout records.
-   Workout with distance and energy.
-   Workout with no distance.
-   Workout with no heart-rate records.
-   Different supported exercise types.
-   Unsupported or unusual exercise type.
-   Required permission denied.
-   Optional metric permission denied.
-   Permission revoked in Health Connect settings.
-   App backgrounded and resumed.
-   Repeated refresh.
-   Large history requiring multiple pages.
-   Provider/query interruption.
-   Local persistence failure or simulated interruption.

Do not treat emulator-only testing as proof of provider integration on
real devices.

## 17. Acceptance criteria

-   [ ] Health Connect is accessed only through the native Kotlin
    integration.
-   [ ] Runtime provider availability and version/support status are
    checked.
-   [ ] Installation/update requirements are handled where applicable.
-   [ ] Only required record-type permissions are declared and
    requested.
-   [ ] No write permission is requested.
-   [ ] Current permissions are verified through the supported API.
-   [ ] Partial permission grants are handled.
-   [ ] Shared TypeScript contract remains provider-neutral and
    consistent with iOS.
-   [ ] Workout records can be queried.
-   [ ] Pagination works for large result sets.
-   [ ] Supported metrics are read when available and authorized.
-   [ ] Missing metrics remain null.
-   [ ] Exercise types are mapped through a tested centralized mapping.
-   [ ] Units and timestamps are normalized.
-   [ ] Health Connect record ID is preserved.
-   [ ] Imported workouts are persisted through the shared repository.
-   [ ] Repeated import does not create duplicate records.
-   [ ] Revoked permissions and provider errors are handled.
-   [ ] Existing local data is not silently deleted when access changes.
-   [ ] Raw health values and precise routes are not logged.
-   [ ] Existing workout list/detail/create/export flows work with
    imported records.
-   [ ] iOS HealthKit workflow and build remain healthy.
-   [ ] Native and shared tests pass.
-   [ ] Real-device Health Connect validation is complete.
-   [ ] Documentation describes provider requirements and sync behavior.

## 18. Risks and implementation notes

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Health Connect provider unavailable Check status at runtime and provide
  or outdated                         a supported install/update path

  SDK and Android version             Validate current official
  compatibility changes               requirements and pin tested
                                      dependencies

  Permission sets differ by record    Request and verify each required
  type                                record type explicitly

  Workout and metric records are      Define tested association and
  separate                            aggregation rules

  Large result sets                   Implement pagination and safe retry

  Repeated imports create duplicates  Use provider record IDs and
                                      idempotent upserts

  Platform permission behavior        Keep the shared contract
  differs from iOS                    provider-neutral and isolate
                                      differences in the adapter

  Sensitive data appears in logs      Redact payloads and prohibit raw
                                      health values/routes in telemetry
  -----------------------------------------------------------------------

## 19. Phase 6 completion handoff

Before starting Phase 7, provide:

1.  Health Connect SDK and Android provider compatibility decisions.
2.  Manifest and permission configuration.
3.  Kotlin service and native bridge contract.
4.  TypeScript-facing shared interface implementation.
5.  Record types and permission rationale.
6.  Exercise-type mapping table.
7.  Metric and unit mapping documentation.
8.  Pagination and synchronization strategy.
9.  Duplicate-safe persistence behavior.
10. Provider availability and permission-state behavior.
11. Native and shared test results.
12. Real-device validation results.
13. iOS and Android build status.
14. Known limitations and deferred route work.

## 20. Phase 7 preview

The next phase is **Cross-Platform Integration**.

It will consolidate both native providers into a dependable end-to-end
product workflow:

-   Real workout data from HealthKit and Health Connect.
-   Consistent source connection and refresh experience.
-   Shared repository integration and synchronization.
-   Cross-provider duplicate detection without unsafe automatic merging.
-   Workout list/detail parity.
-   Template compatibility and static export using real imported data.
-   Permission, empty, partial-data and provider-error parity.
-   iOS and Android regression testing.

Phase 7 should not replace the native adapters. It should prove that the
two providers behave consistently through the shared application while
preserving their legitimate platform differences.

------------------------------------------------------------------------

**End of Phase 6 implementation guide**
