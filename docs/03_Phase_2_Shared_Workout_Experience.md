# KUUVA --- Phase 2: Shared Workout Experience

**Document type:** Phase implementation guide\
**Product:** KUUVA\
**Phase:** 2 of 10\
**Status:** Ready for implementation\
**Platforms:** iOS and Android\
**Primary outcome:** A working workout library and workout detail
experience powered by a normalized domain model and deterministic mock
fixtures.

------------------------------------------------------------------------

## 1. Phase objective

Build the shared workout experience that allows a user to browse
completed workouts, filter and sort the library, and open an individual
workout to inspect its available metrics.

This phase establishes the provider-independent workout model that later
HealthKit and Health Connect integrations will map into. The UI must not
depend on Apple Health, Health Connect, Strava, or any provider-specific
payload.

At the end of Phase 2:

-   KUUVA displays a populated workout library using local mock
    fixtures.
-   Users can search, filter, and sort the workout list.
-   Users can open a workout detail screen.
-   The same shared experience works on iOS and Android.
-   Workout data is represented by validated, normalized TypeScript
    domain objects.
-   Missing metrics are handled honestly and gracefully.
-   Repository access is separated from UI components.
-   Unit and component tests cover the domain rules and main user flows.

**This phase does not import real health data.**

## 2. Product and UX principles

Preserve the product direction established in the master blueprint and
Phase 1:

1.  KUUVA is a fitness content creator, not a workout tracker or
    coaching app.
2.  Keep the path from opening the app to selecting a workout short.
3.  Use a minimal light interface: white/off-white surfaces, restrained
    purple accent, occasional secondary accent, clear typography and
    consistent spacing.
4.  Avoid dashboard clutter, excessive cards, decorative charts, or
    unnecessary gamification.
5.  Show only metrics that exist for a workout.
6.  Do not display missing values as zero.
7.  Keep the experience consistent across iOS and Android.
8.  Use sample data only in development/demo mode and make its sample
    status clear where appropriate.

## 3. Scope

### 3.1 Included

-   Normalized `Workout` domain model.
-   Activity type definitions and display metadata.
-   Runtime validation for workout data.
-   Unit and date formatting utilities.
-   Workout repository interface.
-   Fixture-backed repository implementation.
-   A representative set of mock workouts.
-   Workout library screen.
-   Search, activity filters, date grouping and sorting.
-   Workout detail screen.
-   Loading, empty, no-results and error states.
-   Navigation from the library to workout details and back.
-   Unit, repository and component tests.
-   iOS and Android validation.

### 3.2 Explicitly excluded

-   HealthKit permissions or queries.
-   Health Connect permissions or queries.
-   Strava authentication or API calls.
-   Real workout synchronization or background import.
-   Cross-provider duplicate resolution.
-   Workout recording or live GPS tracking.
-   Template selection, story editor or rendering.
-   Static image or video export.
-   Backend, account creation or cloud synchronization.

These exclusions are deliberate. Phase 2 should stabilize the shared
workout contract before native data sources are introduced.

## 4. Dependencies and prerequisites

Before starting:

-   Phase 0 project setup is complete.
-   Phase 1 shared foundation is merged and builds on iOS and Android.
-   Navigation, design tokens and reusable UI primitives are available.
-   TypeScript strict mode, linting, formatting and test commands are
    configured.
-   The app can run with mock data without connecting a health provider.

If Phase 1 used temporary placeholder screens or mock navigation,
replace only the relevant placeholder routes. Do not rebuild the app
shell.

## 5. Target user flow

1.  User opens the KUUVA workout library.
2.  The library shows recent workouts, grouped by date.
3.  User optionally searches by activity title or activity type.
4.  User optionally selects an activity filter.
5.  User opens a workout row.
6.  KUUVA displays the workout detail page.
7.  User returns to the library.

The library should make workout selection fast. It is not intended to
become a full health analytics dashboard.

## 6. Domain model

Create a provider-independent model in the shared domain layer. Keep
provider payloads and provider-specific identifiers at the integration
boundary.

### 6.1 Workout model

Recommended TypeScript contract:

``` ts
export type WorkoutSource =
  | 'apple_health'
  | 'health_connect'
  | 'strava'
  | 'manual_fixture';

export type ActivityType =
  | 'running'
  | 'walking'
  | 'cycling'
  | 'hiking'
  | 'swimming'
  | 'strength_training'
  | 'functional_training'
  | 'yoga'
  | 'other';

export interface Workout {
  id: string;
  source: WorkoutSource;
  sourceWorkoutId?: string | null;

  activityType: ActivityType;
  title: string;

  startDate: string;
  endDate?: string | null;
  timeZone?: string | null;

  durationSeconds: number;

  distanceMeters?: number | null;
  activeEnergyKcal?: number | null;
  totalEnergyKcal?: number | null;

  averageHeartRateBpm?: number | null;
  maxHeartRateBpm?: number | null;

  elevationGainMeters?: number | null;
  averagePaceSecondsPerKm?: number | null;
  averageSpeedMetersPerSecond?: number | null;

  route?: WorkoutRouteReference | null;

  importedAt: string;
  updatedAt: string;
}

export interface WorkoutRouteReference {
  id: string;
  pointCount?: number | null;
  distanceMeters?: number | null;
  // Route coordinates are intentionally not required in this phase.
}
```

The contract is a shared application model, not a copy of HealthKit or
Health Connect records.

### 6.2 Model rules

-   `id` is KUUVA's stable internal identifier.
-   `source` identifies where the record came from. Phase 2 fixtures use
    `manual_fixture`.
-   `sourceWorkoutId` is optional because not every source exposes a
    usable stable identifier.
-   `startDate`, `endDate`, `importedAt` and `updatedAt` use ISO-8601
    timestamps.
-   Store timestamps in UTC while preserving timezone context needed for
    correct display.
-   `durationSeconds` is stored in seconds.
-   `distanceMeters` is stored in meters.
-   Energy is stored in kilocalories.
-   Heart rate is stored in beats per minute.
-   Pace is stored as seconds per kilometer.
-   Speed is stored in meters per second.
-   Optional metrics may be `null` or absent. Do not use zero to mean
    unavailable.
-   `endDate` may be absent. If both start and end are available,
    validate that end is not before start.
-   Derived metrics must be distinguishable from source-provided
    metrics. Do not silently replace source values with calculations.

### 6.3 Activity type mapping

Create one central activity metadata map. Do not repeat labels and icons
across screens.

Each activity entry should provide:

-   Stable normalized type.
-   User-facing label.
-   Appropriate simple icon or icon name from the chosen icon set.
-   Optional category grouping for filters.
-   Whether distance is commonly relevant.

Initial labels:

  Type                    Display label
  ----------------------- ---------------------
  `running`               Running
  `walking`               Walking
  `cycling`               Cycling
  `hiking`                Hiking
  `swimming`              Swimming
  `strength_training`     Strength Training
  `functional_training`   Functional Training
  `yoga`                  Yoga
  `other`                 Other

Do not infer a more specific activity than the source supports.

## 7. Validation and formatting

### 7.1 Runtime validation

Use the project's selected validation library (Zod was proposed in the
master blueprint) to validate:

-   Required identifiers and title.
-   Supported source and activity type.
-   Valid ISO timestamp strings.
-   Non-negative duration and metric values.
-   Plausible date ordering.
-   Nullable optional fields.
-   Route reference shape.

Validation should fail clearly for malformed fixture or persisted data.
Avoid silently coercing invalid values into apparently valid workout
records.

### 7.2 Formatting utilities

Create shared, testable formatters rather than formatting values inline
in components.

Required utilities:

-   `formatWorkoutDate`
-   `formatWorkoutTime`
-   `formatDuration`
-   `formatDistance`
-   `formatPace`
-   `formatSpeed`
-   `formatEnergy`
-   `formatHeartRate`
-   `formatElevation`

Requirements:

-   Respect the user's selected unit preference from Phase 1 if it
    exists.
-   If no unit preference exists, use a documented default and keep the
    formatter API ready for a future preference.
-   Use locale-aware date/time formatting.
-   Avoid showing seconds in duration when they add no value for the
    chosen presentation.
-   Handle null/undefined values without rendering `0`, `NaN`,
    `undefined`, or placeholder noise.
-   Keep storage units unchanged; convert only for display.

Suggested distance display behavior:

-   Under 1 km: display meters where useful.
-   At or above 1 km: display kilometers or miles according to the
    selected unit preference.
-   Round consistently and avoid false precision.

Pace should be displayed only when distance and duration support a
meaningful pace, or when a valid pace was supplied. Do not derive pace
for non-distance activities.

## 8. Data and repository architecture

### 8.1 Repository contract

UI components must not import fixtures directly or know how data is
stored.

Create a repository interface such as:

``` ts
export interface WorkoutQuery {
  searchText?: string;
  activityTypes?: ActivityType[];
  startDate?: string;
  endDate?: string;
  sortBy?: 'startDate' | 'duration' | 'distance';
  sortDirection?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
}

export interface WorkoutRepository {
  getWorkouts(query?: WorkoutQuery): Promise<Workout[]>;
  getWorkoutById(id: string): Promise<Workout | null>;
}
```

The exact query shape can be adjusted to match the app's data
conventions, but keep it provider-independent.

### 8.2 Fixture repository

Implement a deterministic fixture-backed repository.

-   Store fixtures in `src/data/fixtures/`.
-   Validate fixtures before they are exposed to the feature.
-   Return stable IDs.
-   Support the same query behavior as the eventual local database
    repository.
-   Keep artificial delays out of production logic. If loading states
    need demonstration, use a controlled test/mock layer.
-   Do not expose fixture arrays to UI components.

### 8.3 Local persistence decision

The master blueprint proposes SQLite for local workout and app data. In
this phase, confirm the selected compatible library and create the
repository boundary so the UI does not depend on the storage
implementation.

If the Phase 0/1 project has already selected and configured SQLite,
implement the workout table and repository against it. If it has not,
keep the fixture repository as the active implementation and record the
SQLite decision as an explicit Phase 2 engineering task before real
imports begin. Do not introduce an unreviewed database dependency merely
to complete the screen.

Any database implementation must use explicit migrations and stable
identifiers.

### 8.4 Suggested database fields

If SQLite persistence is implemented in this phase, use a `workouts`
table with columns corresponding to the normalized model:

-   `id` primary key
-   `source`
-   `source_workout_id`
-   `activity_type`
-   `title`
-   `start_date`
-   `end_date`
-   `time_zone`
-   `duration_seconds`
-   `distance_meters`
-   `active_energy_kcal`
-   `total_energy_kcal`
-   `average_heart_rate_bpm`
-   `max_heart_rate_bpm`
-   `elevation_gain_meters`
-   `average_pace_seconds_per_km`
-   `average_speed_meters_per_second`
-   `route_reference_id`
-   `imported_at`
-   `updated_at`

Use nullable columns for optional metrics. Add indexes for common
library queries such as `start_date`, `activity_type` and `source` where
justified by query patterns.

## 9. Mock fixture requirements

Create a useful fixture set rather than five identical running records.

Include a mix of:

-   Running with distance, pace, average/max heart rate and elevation.
-   Walking with distance and duration but no heart-rate data.
-   Cycling with distance, speed, elevation and heart rate.
-   Strength training with duration and energy but no distance.
-   Yoga or functional training with duration and incomplete optional
    metrics.
-   A workout with no route.
-   A workout with a route reference.
-   A workout with missing energy values.
-   A workout with only the minimum required fields.
-   Workouts across multiple dates so date grouping and sorting can be
    tested.

Use realistic, internally consistent sample values. Mark fixture records
with `source: 'manual_fixture'`.

Do not use real personal health data in committed fixtures. Do not make
fixture records look like the current user's actual history.

## 10. Workout library screen

### 10.1 Layout

Keep the library minimal and selection-focused.

Recommended structure:

1.  Screen title: **Workouts**
2.  Small date/range summary if useful.
3.  Search field.
4.  Compact activity filter control.
5.  Chronological workout list grouped by date.
6.  Clear empty or no-results state.

Avoid adding weekly training goals, streaks, coaching insights, calorie
targets, leaderboards or large analytics charts. Those are not KUUVA's
purpose.

### 10.2 Workout row

Each row should show only useful selection information:

-   Activity icon.
-   Workout title or activity label.
-   Date and local start time.
-   Duration.
-   Distance when applicable and available.
-   One secondary metric when it adds value, such as pace for running or
    average speed for cycling.

Keep rows visually compact and consistently aligned. Do not create a
different layout for every activity type.

### 10.3 Search and filters

Search should match:

-   Workout title.
-   Activity display label.

Activity filters should include the supported normalized activity types.
The UI may use a compact horizontal filter or a filter sheet depending
on the Phase 1 navigation and component patterns.

Filter behavior:

-   Filters combine predictably.
-   Clearing filters restores the full list.
-   Search and filters can be used together.
-   No-results state offers a clear way to reset filters.
-   Filter state should not be confused with provider connection state.

### 10.4 Sorting and grouping

Default ordering: newest workout first.

Group by local calendar date with clear labels such as Today, Yesterday,
or a formatted date. The underlying timestamp remains UTC; grouping and
display use the relevant timezone.

If sorting options are exposed, keep the initial choices limited to
date, duration and distance. Do not add complex analytics sorting.

### 10.5 Screen states

Implement:

-   Loading.
-   Loaded with workouts.
-   Empty library.
-   No search/filter matches.
-   Repository error with retry.
-   Pull-to-refresh only if the data source abstraction supports a
    meaningful refresh operation.

Because this phase uses fixtures, do not show fake sync progress or a
fake "Health connected" success state.

For an empty library, explain that workouts will appear after a
supported source is connected in a later integration phase. The user
should still be able to explore the app where applicable.

## 11. Workout detail screen

### 11.1 Layout

The detail screen should help the user understand the selected workout
and later provide the data needed for template selection.

Recommended content:

1.  Activity icon and activity title.
2.  Date and start time.
3.  Primary metric area.
4.  Secondary metrics grid/list.
5.  Route preview placeholder only when a route reference exists and the
    app has a real route visualization implementation.
6.  Source label, if useful for debugging or later user transparency.

Primary metrics should adapt by activity type:

-   Running/walking: distance and duration; pace when available.
-   Cycling: distance and duration; average speed when available.
-   Swimming: distance and duration when available.
-   Strength/functional training: duration and energy when available.
-   Yoga: duration and energy when available.

Secondary metrics may include average/max heart rate, elevation gain,
active energy and total energy when available.

### 11.2 Missing data behavior

-   Hide metric sections that have no value.
-   Do not display a zero for missing values.
-   Do not show an empty chart just because a metric field exists in the
    component design.
-   If only a small set of metrics exists, keep the layout balanced
    rather than filling space with placeholders.
-   Do not invent route maps or route data. A route reference can be
    shown as an availability indicator until route rendering is
    implemented.

### 11.3 Primary action

Add a clear **Create Story** or **Create** action only if Phase 1
navigation has a safe placeholder destination for the next phase.
Otherwise, keep the detail page focused and add the action in Phase 3.

Do not navigate to an unfinished screen that appears broken.

## 12. Navigation and state management

-   Add a workout library route under the existing shared app
    navigation.
-   Add a workout detail route using a stable workout ID.
-   Pass the ID through navigation, not a serialized full workout
    object.
-   Load the selected workout through the repository.
-   Handle an unknown or deleted workout ID with a clear not-found state
    and a route back to the library.
-   Keep transient search/filter UI state separate from domain data.
-   Follow the state-management choice established in Phase 0/1. Do not
    add a second state library.

## 13. Suggested file structure

Adapt to the actual Phase 1 repository. Do not create empty folders
merely to match this illustration.

``` text
src/
├── domain/
│   ├── models/
│   │   ├── workout.ts
│   │   └── activity-type.ts
│   ├── rules/
│   │   └── workout-validation.ts
│   └── repositories/
│       └── workout-repository.ts
│
├── data/
│   ├── fixtures/
│   │   └── workouts.ts
│   ├── mappers/
│   │   └── workout-mapper.ts
│   └── repositories/
│       └── fixture-workout-repository.ts
│
├── features/
│   └── workouts/
│       ├── components/
│       │   ├── workout-row.tsx
│       │   ├── workout-list.tsx
│       │   ├── workout-filters.tsx
│       │   └── workout-metric.tsx
│       ├── hooks/
│       │   ├── use-workouts.ts
│       │   └── use-workout-detail.ts
│       ├── screens/
│       │   ├── workout-library-screen.tsx
│       │   └── workout-detail-screen.tsx
│       └── utils/
│           └── workout-display.ts
│
├── utils/
│   ├── date-format.ts
│   ├── duration-format.ts
│   └── measurement-format.ts
│
└── types/
    └── ...
```

If the Phase 1 structure differs, preserve its conventions and update
this map rather than restructuring the whole app.

## 14. Implementation sequence

Complete tasks in this order.

### Task 1 --- Inspect Phase 1 foundation

-   Review navigation, design tokens, reusable components and state
    management.
-   Confirm the existing app routes and screen conventions.
-   Confirm the test setup.
-   Record any missing prerequisites before implementation.

**Deliverable:** short implementation note identifying the existing
files to reuse and any gaps.

### Task 2 --- Define the workout domain

-   Add `Workout`, `WorkoutSource`, `ActivityType` and route reference
    types.
-   Add runtime validation.
-   Add activity metadata in one central location.
-   Add unit/date formatting utilities.
-   Add unit tests for validation and formatting.

**Deliverable:** stable normalized domain contract.

### Task 3 --- Create fixtures and repository

-   Add representative fixture records.
-   Validate fixtures.
-   Define the repository interface.
-   Implement fixture-backed query behavior.
-   Test search, filtering, sorting, pagination if implemented, and ID
    lookup.

**Deliverable:** UI-independent workout data access.

### Task 4 --- Build the workout library

-   Implement the screen layout.
-   Add search and activity filters.
-   Group workouts by local date.
-   Add compact workout rows.
-   Add loading, empty, no-results and error states.
-   Connect the screen to the repository through the chosen app
    data/state pattern.

**Deliverable:** functional library on both platforms.

### Task 5 --- Build workout details

-   Add the detail route.
-   Load by workout ID through the repository.
-   Render activity-appropriate primary and secondary metrics.
-   Hide missing values.
-   Handle unknown IDs and repository errors.

**Deliverable:** functional workout detail screen.

### Task 6 --- Validate both platforms

-   Run typecheck, lint and tests.
-   Build and launch iOS.
-   Build and launch Android.
-   Test representative small and large screen sizes.
-   Check navigation, safe areas, text scaling and touch targets.
-   Confirm the visual layout remains consistent.

**Deliverable:** Phase 2 demo on iOS and Android.

### Task 7 --- Documentation and handoff

-   Document the domain model and unit conventions.
-   Document fixture repository behavior.
-   Record unresolved database decisions.
-   Record known limitations.
-   Update the project decision log if any architecture choice changed.

**Deliverable:** Phase 2 implementation notes and handoff.

## 15. Testing plan

### 15.1 Domain tests

-   Valid workout parses successfully.
-   Unsupported activity type is rejected.
-   Missing optional metrics are accepted.
-   Null optional metrics remain null.
-   Negative duration or metric values are rejected.
-   Invalid date strings are rejected.
-   End date before start date is rejected.
-   Unit formatters handle zero, small values and null values correctly.
-   Pace is not generated for non-distance activities.

### 15.2 Repository tests

-   Returns all fixtures by default.
-   Sorts newest first by default.
-   Search matches title and activity label.
-   Activity filters return only matching records.
-   Combined search and filters behave correctly.
-   Unknown ID returns null.
-   Empty query results are handled correctly.
-   Invalid fixtures fail validation rather than silently leaking into
    the UI.

### 15.3 Component and workflow tests

-   Library renders workout rows.
-   Search updates the list.
-   Activity filter updates the list.
-   Clear filters restores the list.
-   Empty library state is displayed.
-   No-results state is displayed.
-   Selecting a row opens the correct detail.
-   Detail screen hides missing metrics.
-   Unknown workout ID displays a not-found state.
-   Back navigation returns to the library.

### 15.4 Platform validation

On both iOS and Android:

-   App launches without a health provider connection.
-   Workout library renders.
-   Search and filters work.
-   Detail navigation works.
-   Long titles and large values do not break layout.
-   Safe areas and scrolling behave correctly.
-   No platform-specific implementation is duplicated in shared UI.

## 16. Acceptance criteria

Phase 2 is complete only when all applicable items are satisfied.

-   [ ] A normalized provider-independent `Workout` model exists.
-   [ ] Model validation is implemented and tested.
-   [ ] Units and timestamp conventions are documented.
-   [ ] Missing metrics remain null/absent and are never fabricated.
-   [ ] Activity metadata is centralized.
-   [ ] Fixture records cover multiple activity types and missing-data
    cases.
-   [ ] UI reads data through a repository interface.
-   [ ] Workout library displays newest-first records grouped by date.
-   [ ] Search and activity filters work together.
-   [ ] Empty, no-results, loading and error states are implemented.
-   [ ] Workout detail displays available metrics appropriately.
-   [ ] Missing metrics are hidden or gracefully omitted.
-   [ ] Navigation uses stable workout IDs.
-   [ ] Unit and component tests pass.
-   [ ] TypeScript strict checks and lint pass.
-   [ ] iOS build and Android build remain healthy.
-   [ ] No real health permissions or provider calls are introduced.
-   [ ] No fake sync-success state is shown.
-   [ ] No sensitive personal workout data is logged.

## 17. Risks and implementation notes

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Provider data differs across        Keep the domain model
  platforms                           provider-independent and
                                      optional-field friendly

  Metrics are unavailable for some    Render only supported values and
  activities                          test incomplete records

  Date grouping is inconsistent       Store UTC timestamps and preserve
  across timezones                    timezone context for display

  UI becomes too analytics-heavy      Keep the library selection-focused
                                      and detail metrics concise

  Fixture behavior differs from       Keep query semantics in the
  future database behavior            repository contract and test them

  Premature native integration        Keep HealthKit and Health Connect
  expands scope                       out of this phase
  -----------------------------------------------------------------------

## 18. Phase 2 completion handoff

Before starting Phase 3, provide:

1.  Final `Workout` TypeScript model and validation schema.
2.  Activity type metadata and unit conventions.
3.  Workout repository interface and fixture implementation.
4.  Fixture dataset and its coverage.
5.  Workout library and detail routes/screens.
6.  Test results for domain, repository and UI flows.
7.  iOS and Android build status.
8.  Database decision and migration status.
9.  Known limitations and deferred items.

## 19. Phase 3 preview

The next phase is **Shared Creation Foundation**.

It will build on the workout detail experience to introduce:

-   Template catalogue and template definitions.
-   Activity and metric compatibility rules.
-   Creation project/editor state.
-   Reusable layout and rendering contracts.
-   Static preview using fixtures.

Phase 3 still uses mock workout data. Native health imports remain
scheduled for the later platform integration phases.

------------------------------------------------------------------------

**End of Phase 2 implementation guide**
