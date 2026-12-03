# KUUVA --- Phase 7: Cross-Platform Integration

**Document type:** Phase implementation specification\
**Product:** KUUVA\
**Phase:** 7 of 10\
**Focus:** Real-data workflows, deduplication, synchronization and
platform parity\
**Platforms:** iOS and Android\
**Status:** Implementation specification

------------------------------------------------------------------------

## 1. Phase objective

Connect the completed native integrations from Phase 5 (HealthKit) and
Phase 6 (Health Connect) to KUUVA's shared application, repository and
presentation layers.

At the end of this phase, a user should be able to:

1.  Connect or review the supported health-data source for their
    platform.
2.  Import completed workouts from that source.
3.  Refresh workout data without creating duplicate local records.
4.  Browse a unified workout library.
5.  Open a workout and see the metrics actually available for it.
6.  Select a compatible template and create a static graphic.
7.  Export and share that graphic using the Phase 4 workflow.
8.  Understand connection, permission, synchronization and error states.

The same shared product workflow must work on iOS and Android.
Provider-specific behavior remains inside the native adapters and their
platform-specific orchestration.

**Main outcome:** KUUVA has reliable real-data workflows, conservative
duplicate handling, repeatable synchronization and demonstrated
iOS/Android parity.

## 2. Phase boundaries

### 2.1 Included

-   Audit and integration of the Phase 5 and Phase 6 native contracts.
-   Shared connection-status model and platform-aware connection UX.
-   Integration of native workout providers with shared repositories.
-   Real workout import into local persistence.
-   Initial and incremental synchronization.
-   Per-source synchronization state and error reporting.
-   Stable source identity and conservative cross-source duplicate
    detection.
-   Workout list and detail using real imported records.
-   Metric reconciliation and source attribution.
-   Template compatibility using real workout metrics.
-   End-to-end static image creation, export and sharing with real
    workout data.
-   Shared, adapter and end-to-end tests.
-   Real-device validation on iOS and Android.

### 2.2 Excluded

-   Animated video generation or video encoding. This belongs to Phase
    9.
-   Animated GPS route rendering or advanced route styling.
-   Strava integration. It remains optional and subject to current API
    terms and approval.
-   Backend, cloud synchronization, mandatory accounts or uploading
    workout history.
-   Premium subscriptions or paid template infrastructure.
-   Live workout recording or GPS tracking.
-   Replacing HealthKit or Health Connect with another provider.
-   Destructive automatic merging of uncertain duplicate records.

Phase 7 uses the static image creation and export foundation from Phases
3 and 4. It does not turn the static workflow into a video workflow.

## 3. Prerequisites

Do not begin end-to-end integration until the following are available:

-   [ ] Phase 0 project setup and both platform builds are healthy.
-   [ ] Phase 1 shared navigation, design system and application
    foundation are complete.
-   [ ] Phase 2 normalized Workout model, local persistence and workout
    screens are complete.
-   [ ] Phase 3 template catalogue, editor model and static preview are
    complete.
-   [ ] Phase 4 static image rendering, device save and native sharing
    are complete.
-   [ ] Phase 5 HealthKit adapter has passed its native tests on a real
    iOS device.
-   [ ] Phase 6 Health Connect adapter has passed its native tests on a
    real Android device.
-   [ ] Both adapters expose documented TypeScript-facing contracts.
-   [ ] Database migrations and import idempotency mechanisms are in
    place.
-   [ ] Representative test accounts/devices contain workouts with
    varied metric availability.

If an earlier phase has a defect in its core contract, fix it in that
phase or record a deliberate architecture change before proceeding. Do
not hide a broken provider adapter with special cases in shared UI code.

## 4. Architecture and integration rules

### 4.1 Target data flow

``` text
Shared React Native UI
        |
        v
Shared application use cases
        |
        +-------------------------------+
        |                               |
        v                               v
Connection / sync coordinator      Workout queries
        |                               |
        v                               v
Provider interfaces               Shared workout repository
        |                               |
        +---------------+---------------+
                        |
                        v
              Local persistence layer
                        |
                        v
             Normalized Workout records

iOS provider interface              Android provider interface
        |                                     |
        v                                     v
HealthKit native adapter             Health Connect native adapter
        |                                     |
        v                                     v
Apple HealthKit                       Android Health Connect
```

The shared application layer owns orchestration, domain rules and
repository behavior. Native adapters own provider API calls, platform
permission behavior and provider-specific mapping.

UI components must not call native HealthKit or Health Connect APIs
directly.

### 4.2 Integration principles

1.  Keep the shared TypeScript contract stable across platforms.
2.  Keep provider payloads inside the adapter boundary.
3.  Preserve the original provider identity and source attribution.
4.  Make imports idempotent.
5.  Keep synchronization state separately for each source.
6.  Do not advance a provider cursor or anchor before the corresponding
    changes are safely persisted.
7.  Do not treat missing metrics as zero.
8.  Do not silently merge uncertain records.
9.  Keep workout data local by default.
10. Keep platform differences explicit where the provider APIs genuinely
    behave differently.

## 5. Step 1 --- Audit and freeze the provider contracts

Review the Phase 5 and Phase 6 implementations before connecting them to
shared screens.

### 5.1 Contract review

Confirm that both adapters provide equivalent shared capabilities where
the underlying platform permits them:

-   Provider availability.
-   Current permission/access status to the extent the platform exposes
    it.
-   Requesting the minimum required permissions.
-   Reading workout records.
-   Reading associated metrics where available.
-   Initial bounded import.
-   Incremental changes or synchronization support.
-   Pagination or batching where required.
-   Provider-specific error information mapped to stable application
    error categories.
-   Source workout identifiers and source metadata.
-   Explicit indication of unsupported or unavailable capabilities.

### 5.2 Suggested shared TypeScript interface

Adapt names to the contracts already implemented in Phases 5 and 6. Do
not introduce a second competing interface merely to match this example.

``` ts
type WorkoutSource = "apple_health" | "health_connect";

type ProviderAvailability =
  | "available"
  | "not_available"
  | "requires_install_or_update"
  | "restricted"
  | "unknown";

type AccessState =
  | "not_requested"
  | "available"
  | "limited_or_partial"
  | "not_available"
  | "unknown";

interface WorkoutProvider {
  readonly source: WorkoutSource;

  getAvailability(): Promise<ProviderAvailability>;

  getAccessState(): Promise<AccessState>;

  requestAccess(): Promise<void>;

  readInitialWorkouts(
    options: InitialImportOptions
  ): Promise<WorkoutImportBatch>;

  readChanges(
    cursor: ProviderSyncCursor | null
  ): Promise<WorkoutChangeBatch>;
}
```

The example is a shared application-facing contract, not a claim that
HealthKit and Health Connect have identical permission semantics.
Preserve adapter-specific details where necessary.

### 5.3 Important platform difference: permission visibility

**HealthKit:** The app must not infer that read access was denied merely
because a query returned no records or because an authorization request
completed. HealthKit intentionally does not provide a reliable way to
distinguish every denied-read case from an empty result. Model this
uncertainty honestly.

**Health Connect:** Permission introspection is available for supported
record types. Re-check access when the app resumes or before
synchronization, because permissions can change outside KUUVA.

The shared UI should use truthful, platform-specific status descriptions
rather than pretending these two permission systems are identical.

### 5.4 Contract conformance tests

Create shared contract tests that can be run against both provider
adapters with platform-specific fixtures. Verify:

-   Returned records validate against the shared Workout schema.
-   Source and source workout identity are present where the provider
    supplies them.
-   Optional metrics remain optional.
-   Unit conversion is consistent.
-   Errors map to documented application categories.
-   Pagination and incremental change behavior are deterministic.
-   Repeated reads do not produce unstable internal identities.

**Deliverable:** A short provider contract matrix documenting common
behavior and intentional differences.

## 6. Step 2 --- Implement unified connection status

Create a shared connection model that supports a consistent UI without
erasing provider-specific meaning.

### 6.1 Connection model

A suggested model:

``` ts
interface WorkoutSourceConnection {
  source: WorkoutSource;
  availability: ProviderAvailability;
  accessState: AccessState;
  lastSuccessfulSyncAt: string | null;
  lastAttemptedSyncAt: string | null;
  syncStatus:
    | "idle"
    | "checking"
    | "syncing"
    | "success"
    | "partial_success"
    | "failed";
  lastErrorCode: string | null;
  lastErrorAt: string | null;
}
```

Persist only the fields needed for product behavior and user-visible
status. Do not store secrets or raw provider payloads in this object.

### 6.2 Platform-aware provider selection

-   On iOS, present Apple Health as the supported native health source.
-   On Android, present Health Connect as the supported native health
    source.
-   Do not show an unavailable provider as though it can be connected on
    that device.
-   Explain installation/update requirements where applicable.
-   Provide a route to the relevant device settings when appropriate and
    supported.
-   Keep future providers out of the connection screen until they are
    implemented.

### 6.3 Connection UX states

Implement the following states:

  -----------------------------------------------------------------------
  State                               User-facing behavior
  ----------------------------------- -----------------------------------
  Not connected / access not          Explain the benefit and provide a
  requested                           connect action

  Provider unavailable                Explain what is unavailable and
                                      what the user can do

  Access available                    Show connected state and last
                                      successful sync

  Partial access                      Explain that only some data types
                                      may be available

  Access needs review                 Prompt the user to review device
                                      settings without claiming access is
                                      denied when the platform cannot
                                      confirm it

  Syncing                             Show progress or a clear
                                      in-progress state

  Sync completed                      Show last successful sync and
                                      updated workout count where
                                      reliable

  Sync partially completed            Explain that some records could not
                                      be imported and allow retry

  Sync failed                         Show a useful error and retry
                                      action
  -----------------------------------------------------------------------

Do not display a false "connected successfully" state before the
platform reports a usable result.

### 6.4 Disconnect behavior

Provide a disconnect or stop-reading action appropriate to the platform.
Explain what it does:

-   KUUVA stops requesting or importing data from that source.
-   Previously imported local workouts are not silently deleted.
-   If the user wants to delete locally imported data, provide a
    separate, explicit data-deletion action with confirmation.
-   Do not imply that disconnecting KUUVA revokes every permission at
    the operating-system level if it does not.

**Deliverable:** A working connection/integrations screen and shared
connection-status repository.

## 7. Step 3 --- Connect provider adapters to shared repositories

### 7.1 Repository responsibilities

The shared workout repository should provide operations similar to:

``` ts
interface WorkoutRepository {
  list(options: WorkoutListOptions): Promise<WorkoutPage>;

  getById(id: string): Promise<Workout | null>;

  upsertImported(
    workouts: NormalizedWorkout[]
  ): Promise<ImportPersistenceResult>;

  getSyncState(
    source: WorkoutSource
  ): Promise<SourceSyncState | null>;

  saveSyncState(
    state: SourceSyncState
  ): Promise<void>;
}
```

Use the actual repository and database abstractions already established
in Phase 2. The signatures above are illustrative.

### 7.2 Import orchestration

Create a shared use case responsible for:

1.  Checking provider availability.
2.  Reading current access status where supported.
3.  Obtaining the correct source-specific sync state.
4.  Starting an initial or incremental read.
5.  Validating and normalizing returned records.
6.  Applying source identity and duplicate rules.
7.  Persisting records and changes.
8.  Persisting the new sync cursor only after successful persistence.
9.  Updating connection and sync status.
10. Returning a summary suitable for the UI.

Do not put this sequence in a screen component.

### 7.3 Atomicity and cursor safety

A sync cursor or anchor represents progress through provider changes. If
the app saves the cursor before saving the corresponding workout
changes, a crash can cause records to be skipped permanently.

Use a transaction where the database supports it:

-   Persist the imported changes.
-   Persist the corresponding source cursor/anchor in the same
    transaction.
-   Commit both together.

If a provider API requires multiple batches, persist each batch and its
continuation state safely. Document the recovery behavior if the
provider's cursor cannot be committed atomically with local records.

### 7.4 Initial import limits

-   Use a bounded initial history window rather than reading an
    unlimited history by default.
-   Choose the initial time window based on the product decision made in
    earlier phases.
-   Make the boundary configurable without changing domain logic.
-   Provide a clear path for a future "load older workouts" capability
    if required.
-   Avoid fetching route details for every workout unless a feature
    needs them and the relevant permission exists.

Do not invent a new default history duration in code if the project has
not agreed one. Record the decision before implementation.

### 7.5 Incremental synchronization

-   Maintain independent cursors/anchors per provider.
-   Use the provider's supported change mechanism.
-   Handle inserted, updated and deleted records where the provider
    exposes them.
-   Re-read or refresh a record when the provider indicates that its
    associated data changed.
-   Handle expired or invalid cursors with a documented recovery path,
    such as a bounded re-import.
-   Keep sync idempotent so retrying a batch is safe.
-   Prevent overlapping sync jobs for the same source.
-   Do not block the UI thread while importing.
-   Re-check access when the app returns to the foreground.

### 7.6 Failure recovery

Handle these cases explicitly:

-   Provider unavailable before sync begins.
-   Permission/access changed during sync.
-   Provider query fails.
-   Pagination or batch read fails.
-   A single malformed record is returned.
-   Local database write fails.
-   App is terminated during import.
-   Cursor becomes invalid or expires.
-   Two sync requests arrive close together.

A single bad record should not silently corrupt the batch. Define
whether the record is skipped with a safe diagnostic, retried, or causes
the batch to fail. Preserve enough non-sensitive diagnostic information
to investigate the issue.

**Deliverable:** Repeatable initial and incremental import through
shared use cases and repositories.

## 8. Step 4 --- Implement conservative duplicate detection

The same physical workout can be recorded by more than one app or device
and written into both Apple Health and Health Connect ecosystems. KUUVA
must avoid showing obvious duplicates while preserving the original
source records.

### 8.1 Identity hierarchy

Use this order:

1.  **Exact source identity:** `(source, sourceWorkoutId)` is the
    authoritative identity for a provider record.
2.  **Cross-source candidate matching:** compare available workout
    attributes to identify records that may represent the same activity.
3.  **Uncertain match:** retain both records and do not automatically
    merge them.

Never treat a provider workout ID as globally unique across different
providers.

### 8.2 Candidate matching attributes

Use only attributes that are actually available:

-   Activity type after mapping to a common category.
-   Start time.
-   Duration.
-   Distance, when available.
-   End time, when available.
-   Other stable provider metadata only where its meaning is documented.

Do not match on a single weak attribute such as activity type or date
alone.

### 8.3 Matching strategy

Implement matching as a deterministic domain service, independent of UI
and native APIs.

Suggested sequence:

1.  Normalize activity types and timestamps.
2.  Compare candidate records within a bounded time window.
3.  Compare duration using a documented tolerance.
4.  Compare distance only when both records have distance values.
5.  Use additional evidence only when its semantics are known.
6.  Return a match classification and evidence, not merely a boolean.

Suggested result:

``` ts
type DuplicateMatchResult =
  | { kind: "exact_source_record" }
  | {
      kind: "probable_cross_source_duplicate";
      matchedWorkoutId: string;
      evidence: string[];
    }
  | {
      kind: "possible_duplicate";
      matchedWorkoutId: string;
      evidence: string[];
    }
  | { kind: "no_match" };
```

The actual tolerances must be chosen and documented using realistic
fixture data. Do not copy arbitrary thresholds into production without
validation.

### 8.4 Preserve records and provenance

A probable cross-source duplicate must not cause destructive deletion or
irreversible merging.

Preferred behavior:

-   Preserve each provider record and its source identity.
-   Associate likely duplicates in a duplicate-group or relationship
    model.
-   Choose one display representation for the combined workout list when
    confidence is high enough and the product policy is explicit.
-   Keep a way to inspect the source attribution.
-   Keep both records available for reconciliation and future policy
    changes.
-   If confidence is uncertain, show both rather than hiding a
    potentially distinct workout.

The product layer may choose a preferred representation, but the
underlying source records must remain traceable.

### 8.5 Display representation policy

Define a deterministic display policy and document it. Possible inputs
include:

-   User-selected preferred source, if such a preference is introduced.
-   Metric completeness.
-   Availability of useful workout details.
-   Source reliability for a particular field, where validated.

Do not assume that one provider is always better for every metric. Do
not average conflicting heart-rate, distance or energy values without a
clear product and data-quality rationale.

### 8.6 Duplicate test fixtures

Include cases for:

-   Same source ID imported repeatedly.
-   Same workout represented in two providers with near-identical
    fields.
-   Similar start time but different duration.
-   Same activity type and date but clearly different sessions.
-   One record missing distance.
-   Different activity categories that map to the same normalized type.
-   Cross-midnight workouts and timezone boundaries.
-   Small provider rounding differences.
-   Two workouts recorded close together.
-   A probable match whose metrics conflict.

**Deliverable:** Tested duplicate classification, source-preserving
relationships and documented display policy.

## 9. Step 5 --- Reconcile metrics without fabricating data

Provider records can differ because of device sensors, recording apps,
sampling, rounding and metric availability.

### 9.1 Data rules

-   `null` means unavailable or not supplied.
-   `0` means a measured or explicitly supplied zero only when the
    source semantics support that interpretation.
-   Do not replace null with zero for display convenience.
-   Do not average conflicting provider values automatically.
-   Preserve the source record's original metrics.
-   Keep derived metrics distinguishable from provider-supplied metrics.
-   Use normalized units internally and user preferences for display.
-   Document the source and calculation used for any derived metric.

### 9.2 Metric-specific handling

  -----------------------------------------------------------------------
  Metric                              Integration rule
  ----------------------------------- -----------------------------------
  Duration                            Preserve provider duration and use
                                      consistent seconds internally

  Distance                            Normalize to meters; preserve
                                      source value/provenance

  Active energy                       Normalize to kilocalories; do not
                                      substitute total energy silently

  Total energy                        Keep distinct from active energy

  Average heart rate                  Use only when the source provides a
                                      valid value

  Maximum heart rate                  Keep distinct from average heart
                                      rate

  Elevation gain                      Normalize to meters; preserve
                                      missing values

  Pace                                Derive only when distance and
                                      duration are valid and units are
                                      explicit

  Speed                               Derive only from valid distance and
                                      duration; distinguish from source
                                      value

  Route                               Keep optional and
                                      permission-dependent; do not infer
                                      a route from distance
  -----------------------------------------------------------------------

### 9.3 Workout detail behavior

The shared workout detail screen should:

-   Show the metrics available for the selected display record.
-   Hide unsupported or missing metrics instead of displaying
    placeholder zeros.
-   Keep activity-specific metric sections.
-   Display source attribution where useful.
-   Avoid suggesting that the record is complete if some metrics are
    unavailable.
-   Handle a workout with only activity type, start time and duration.
-   Handle workouts with distance but no heart-rate data.
-   Handle workouts with heart-rate data but no distance.
-   Handle indoor workouts without GPS routes.

**Deliverable:** Consistent, honest metric presentation for real records
from both providers.

## 10. Step 6 --- Connect real data to the workout library

Integrate the repository with the Phase 2 workout screens.

### 10.1 Workout library

Support:

-   Initial loading.
-   Pull-to-refresh or an equivalent explicit refresh action.
-   Chronological workout listing.
-   Activity-type filtering.
-   Date grouping and existing search behavior.
-   Empty state when no workouts are available.
-   Disconnected/provider-unavailable state.
-   Partial data and source attribution.
-   Pagination or incremental loading if required by the chosen local
    repository design.
-   A clear way to open connection settings.

The list must not become a general health dashboard. Keep the main job
focused on choosing a workout to create content from.

### 10.2 Refresh behavior

A refresh action should:

1.  Trigger the shared sync use case for the active platform provider.
2.  Prevent duplicate concurrent syncs.
3.  Display a clear in-progress state.
4.  Update the list after persistence succeeds.
5.  Preserve the current scroll position where practical.
6.  Show a recoverable error if refresh fails.
7.  Avoid clearing already imported records on a transient provider
    failure.

### 10.3 Sorting and grouping

Use a consistent timezone-aware date strategy. Verify workouts around
midnight, timezone changes and daylight-saving transitions where
applicable. The displayed local date should not change unpredictably
because a timestamp was converted twice.

**Deliverable:** The workout library is backed by local records imported
from the active native provider.

## 11. Step 7 --- Complete the real-data creation workflow

Connect the existing Phase 3 and Phase 4 creation flow to real imported
workouts.

### 11.1 Template compatibility

For each workout:

-   Evaluate the normalized activity type.
-   Evaluate required metrics.
-   Determine which optional metrics are present.
-   Show only compatible templates or clearly explain why a template is
    unavailable.
-   Do not make a template appear compatible by substituting fake
    values.
-   Keep compatibility rules in shared domain logic.

### 11.2 Editor and preview

-   Pass normalized workout data to the existing editor/render model.
-   Preserve the selected workout and template while the user customizes
    the design.
-   Hide or adapt optional metric elements when data is missing.
-   Keep the preview consistent with the final exported image.
-   Avoid querying native providers directly from the editor.
-   Ensure the creation project remains usable if a later sync updates
    the underlying workout.

### 11.3 Export and sharing

Use the Phase 4 export pipeline:

1.  Select a real workout.
2.  Select a compatible template.
3.  Customize supported elements.
4.  Generate the static preview.
5.  Render the final output at the selected export dimensions.
6.  Save to the device or open the native share sheet.
7.  Record the export result using the existing export model.

Handle export permission denial, insufficient storage, renderer errors
and share cancellation without losing editor state.

### 11.4 End-to-end workflow scenarios

At minimum, demonstrate:

-   Running workout with distance, duration and heart rate.
-   Indoor workout without route or distance.
-   Workout with incomplete optional metrics.
-   Workout imported after a refresh.
-   Workout whose source record was updated.
-   A duplicate candidate represented in two source records, using test
    fixtures if both sources cannot be present on one device.
-   Static export from a real imported workout on each platform.

**Deliverable:** Complete real-workout-to-static-export workflow on iOS
and Android.

## 12. Step 8 --- Synchronization lifecycle and app state

### 12.1 When to synchronize

Define and document the sync triggers:

-   First successful connection / initial import.
-   User-initiated refresh.
-   App foreground/resume when appropriate.
-   Any future scheduled/background sync only if supported, permitted
    and validated.

Do not promise immediate background synchronization. Mobile operating
systems control background execution and may delay or skip it.

### 12.2 Foreground lifecycle

When the app returns to the foreground:

1.  Re-check provider availability.
2.  Re-check permission/access state where the platform supports it.
3.  Compare current connection state with the last known state.
4.  Trigger or offer a sync according to the product's freshness policy.
5.  Update visible status without blocking unrelated app usage.

### 12.3 Per-source state

Keep independent sync state for each provider, including:

-   Last attempted time.
-   Last successful time.
-   Current sync status.
-   Cursor/anchor or equivalent continuation state.
-   Last safe error category.
-   Initial-import completion state.

Do not use a single global "last sync" timestamp if it hides the fact
that one source succeeded and another failed.

### 12.4 Stale data

If the last successful sync is old:

-   Show the last successful sync time.
-   Offer refresh.
-   Do not label stale data as current.
-   Keep previously imported workouts usable while the provider is
    unavailable.

**Deliverable:** Predictable sync lifecycle and accurate per-source
freshness indicators.

## 13. Step 9 --- Error handling and user recovery

Implement and test the following:

  -----------------------------------------------------------------------
  Scenario                            Required behavior
  ----------------------------------- -----------------------------------
  Provider unavailable                Explain provider status and retain
                                      local workouts

  Permission not requested            Explain why access is needed and
                                      offer connection

  HealthKit access is uncertain       Do not claim denial based on an
                                      empty read

  Health Connect permission revoked   Reflect current permission state
                                      and guide user to settings

  Partial permissions                 Import permitted data and explain
                                      limitations where useful

  No workouts found                   Show a helpful empty state, not an
                                      import failure

  Workout has incomplete metrics      Display available metrics only

  Unsupported activity                Preserve or safely classify the
                                      record according to the domain
                                      policy

  One malformed record                Apply documented skip/retry policy
                                      without corrupting other records

  Provider query fails                Keep local data and provide retry

  Database write fails                Do not advance sync cursor beyond
                                      unpersisted changes

  Cursor invalid or expired           Use documented recovery path

  Duplicate uncertain                 Preserve both source records

  Renderer fails                      Preserve editor configuration and
                                      allow retry

  Export permission denied            Explain how to proceed without
                                      losing the creation project

  Insufficient storage                Show actionable recovery guidance
  -----------------------------------------------------------------------

Error messages should be understandable, non-technical and specific
enough to guide recovery. Technical diagnostics should not expose raw
health payloads or precise route data.

## 14. Step 10 --- Privacy and local data handling

Phase 7 introduces real personal workout data into the full product
workflow. Re-check privacy behavior across the entire path.

Requirements:

-   Keep imported workouts and creation projects local by default.
-   Do not upload full health records to a KUUVA backend.
-   Do not log raw provider payloads, precise routes, tokens or
    sensitive health metrics.
-   Keep source identifiers only where required for idempotency,
    traceability and synchronization.
-   Explain the difference between disconnecting a provider and deleting
    locally imported data.
-   Provide explicit deletion behavior for local imported records if the
    product supports it.
-   Ensure deleting a workout does not accidentally delete an exported
    image unless that behavior is separately specified.
-   Ensure export files are stored only through the intended device
    media/share workflows.
-   Re-check privacy policy wording against actual implementation before
    public release.

This phase does not introduce an account system, cloud backup or remote
health-data storage.

## 15. Step 11 --- Testing strategy

Testing must cover shared logic, both adapters and complete user
journeys.

### 15.1 Shared unit tests

-   Provider contract validation.
-   Workout normalization.
-   Unit conversion.
-   Timezone-aware date grouping.
-   Derived pace and speed calculations.
-   Duplicate identity and candidate matching.
-   Duplicate confidence classification.
-   Display representation selection.
-   Metric reconciliation.
-   Template compatibility.
-   Sync state transitions.
-   Cursor persistence ordering.
-   Retry and idempotency behavior.

### 15.2 Repository and integration tests

-   Initial import persists records.
-   Repeating the same import does not create duplicates.
-   Incremental updates modify the correct source record.
-   Deletion changes are handled where supported.
-   Failed persistence does not advance the cursor.
-   An invalid cursor follows the documented recovery path.
-   Concurrent sync requests are serialized or safely rejected.
-   One malformed record follows the documented policy.
-   Existing local workouts remain available after provider failure.
-   Duplicate groups preserve source records and provenance.

### 15.3 Shared UI tests

-   Connection states.
-   Platform-specific provider label.
-   Permission/access status.
-   Sync progress and failure.
-   Empty workout library.
-   Populated workout library.
-   Filtering and search.
-   Workout detail with complete metrics.
-   Workout detail with missing metrics.
-   Template compatibility.
-   Static preview.
-   Export success and failure.
-   Disconnect and local-data deletion distinction.

### 15.4 Native adapter tests

**iOS / HealthKit** - Provider availability. - Permission request
flow. - Empty query behavior without inferring denial. - Workout query
and metric association. - Incremental anchor behavior. - Route
availability and missing route behavior. - Access changes and app
foreground/resume behavior. - Query and persistence interruption
recovery.

**Android / Health Connect** - Provider availability and
installation/update state. - Permission request and current permission
introspection. - Workout record query and pagination. - Associated
metric record retrieval. - Incremental change behavior where
supported. - Permission revocation and app resume behavior. - Query and
persistence interruption recovery.

### 15.5 End-to-end tests

Run on real devices:

**iOS** 1. Install the development build. 2. Connect Apple Health using
the required permissions. 3. Import workouts. 4. Refresh and confirm
idempotency. 5. Open a workout with missing and present metrics. 6.
Select a compatible template. 7. Export a static image. 8. Revoke or
change access in system settings and return to KUUVA. 9. Verify the app
communicates the resulting state honestly.

**Android** 1. Install the development build and verify Health Connect
availability. 2. Connect using the required permissions. 3. Import
workouts. 4. Refresh and confirm idempotency. 5. Open a workout with
missing and present metrics. 6. Select a compatible template. 7. Export
a static image. 8. Change permissions in Health Connect settings and
return to KUUVA. 9. Verify the app communicates the resulting state
honestly.