# KUUVA --- Phase 1: Shared Foundation

**Document:** Phase implementation guide\
**Phase:** 1 of 10\
**Focus:** Shared application foundation\
**Expected outcome:** KUUVA runs on iOS and Android with shared
navigation, a minimal design system, reusable UI foundations and
deterministic mock data.\
**Prerequisite:** Phase 0 completed and accepted\
**Source of truth:** KUUVA Master Development Blueprint, Version 1.0

------------------------------------------------------------------------

## 1. Objective

Build the first usable shared application layer on top of the project
foundation established in Phase 0.

At the end of Phase 1:

-   KUUVA has a working shared React Native application on iOS and
    Android.
-   Navigation and the initial screen structure are in place.
-   A reusable light-theme design system is established.
-   Shared components follow the agreed visual direction.
-   Basic app state and asynchronous data conventions are established.
-   The app can load deterministic mock data without connecting to a
    health provider.
-   Loading, empty and error UI patterns are demonstrated.
-   The project remains buildable on both platforms.

Phase 1 is a foundation phase. It is not the phase for real workout
import, the complete workout domain model, template rendering or export.
Those are handled in later phases.

## 2. Product experience principles

Preserve the product principles in the master blueprint:

1.  **Creator-first:** the primary purpose is turning completed workouts
    into visual content.
2.  **Import, don't replace:** KUUVA is not a workout tracker or
    training planner.
3.  **Fast path to creation:** avoid making users navigate a complicated
    dashboard before creating something.
4.  **Beautiful by default:** templates should eventually produce strong
    results without requiring design skills.
5.  **Cross-platform consistency:** shared screens and behavior should
    be consistent on iOS and Android.
6.  **Native where necessary:** native health capabilities will be
    integrated later behind platform adapters.
7.  **Privacy-conscious:** do not request health permissions or upload
    health records in this phase.
8.  **Reliable exports:** rendering/export architecture is prepared
    later; do not simulate a completed export in this phase.

### 2.1 Visual direction

Use the UI direction already established for KUUVA:

-   Light theme as the default.
-   Clean white/off-white surfaces.
-   Purple as the primary accent, with restrained gradient use.
-   Occasional warm accent color where it has a clear purpose.
-   Minimal, calm layouts with consistent spacing.
-   Clear typography and readable metric hierarchy.
-   Simple line icons.
-   Avoid busy, staggered layouts and decorative cards that do not add
    information.
-   Use real workout content or realistic fixtures in previews, not
    decorative fitness illustrations everywhere.

The onboarding and dashboard mockups are visual references, not
permission to add mandatory account creation. The master blueprint
explicitly excludes mandatory account creation from the initial scope.

## 3. Scope

### Included

-   Shared app entry point and app-level providers.
-   Navigation structure using the selected Expo Router setup.
-   Initial onboarding flow shell.
-   Main app shell and tab/navigation structure.
-   Reusable design tokens and common components.
-   Basic UI state management conventions.
-   Async state/data-fetching conventions.
-   Mock-data provider and fixture loading.
-   Cross-platform layout and safe-area handling.
-   Reusable loading, empty and error states.
-   Accessibility baseline.
-   Component and navigation tests.
-   iOS and Android validation.

### Not included

-   Real HealthKit or Health Connect integration.
-   Health permission prompts.
-   Workout import and synchronization.
-   Final normalized Workout model and full workout repository.
-   Persistent workout database or migration system.
-   Final workout list/detail implementation.
-   Template catalogue, editor or renderer.
-   Static image export or video generation.
-   Account registration, login or mandatory profile setup.
-   Backend, cloud sync or subscription logic.

## 4. Prerequisites

Before starting:

-   Phase 0 acceptance criteria are complete.
-   Repository, app identifiers and Expo development-build workflow are
    documented.
-   iOS simulator and Android emulator builds work.
-   TypeScript strict mode is enabled.
-   ESLint, Prettier, test command and CI are available.
-   The selected React Native/Expo versions are pinned.
-   The project README contains reproducible setup instructions.

If Phase 0 is incomplete, resolve that first. Building screens on top of
an unstable build environment is an avoidable form of entertainment.

## 5. Application structure

Use the feature-oriented structure from the master blueprint. Create
only folders needed by Phase 1; later feature folders can be added in
their own phases.

``` text
kuuva/
├── app/
│   ├── _layout.tsx
│   ├── index.tsx
│   ├── (onboarding)/
│   │   ├── _layout.tsx
│   │   ├── welcome.tsx
│   │   └── connect-source.tsx
│   └── (tabs)/
│       ├── _layout.tsx
│       ├── home.tsx
│       └── settings.tsx
│
├── src/
│   ├── app/
│   │   ├── providers/
│   │   └── config/
│   ├── components/
│   │   ├── buttons/
│   │   ├── cards/
│   │   ├── feedback/
│   │   ├── icons/
│   │   └── layout/
│   ├── design-system/
│   │   ├── tokens/
│   │   ├── theme/
│   │   └── typography/
│   ├── features/
│   │   ├── onboarding/
│   │   ├── home/
│   │   └── settings/
│   ├── data/
│   │   └── fixtures/
│   ├── state/
│   ├── hooks/
│   ├── utils/
│   └── types/
│
├── docs/
│   ├── decisions/
│   └── ui/
└── tests/
```

The exact route filenames may be adjusted to the Expo Router version and
the navigation decisions recorded in Phase 0. The structure above is a
suggested implementation layout, not a mandate to create empty modules.

## 6. Navigation and app flow

### 6.1 Navigation requirements

Implement navigation that:

-   Works consistently on iOS and Android.
-   Supports onboarding and the main app shell.
-   Handles back navigation correctly.
-   Does not require a connected health provider to enter the app.
-   Does not require account creation.
-   Can later accept a route to a selected workout, template, editor and
    export flow.
-   Keeps route definitions separate from feature UI implementation
    where practical.

### 6.2 Initial routes

Implement only the routes needed to demonstrate the shared foundation:

  -----------------------------------------------------------------------
  Route / screen          Purpose                 Phase 1 behavior
  ----------------------- ----------------------- -----------------------
  Welcome                 Explain what KUUVA does Static content and
                                                  continue action

  Connect source          Explain that workout    Platform-aware source
                          data can be connected   label; no permission
                                                  request yet

  Home                    Main app landing area   Mock content and useful
                                                  no-data state

  Settings                Basic app settings      Placeholder settings
                          shell                   sections only
  -----------------------------------------------------------------------

Do not create all screens from the later UI mockup set in this phase.
Workout history, workout details, template selection, editor and export
belong to later phases.

### 6.3 Onboarding behavior

-   Welcome screen communicates that KUUVA turns completed workouts into
    shareable graphics and videos.
-   Use the tagline **"Create your fitness story."**
-   The user can continue without connecting a data source.
-   The connect-source screen may explain Apple Health on iOS and Health
    Connect on Android, but must not request permissions in Phase 1.
-   Provide a skip/continue-later path.
-   Do not insert email, Apple or Google account registration as a
    required step.
-   Do not show a successful connection state when no provider is
    connected.

### 6.4 Main app shell

The home screen should demonstrate the intended minimal design language
and creator-first direction. It may include:

-   A concise KUUVA greeting/header.
-   A primary action to connect workout data when no source is
    connected.
-   A clear empty state explaining that imported workouts will appear
    here.
-   A small mock-data preview in development mode only, clearly marked
    as sample data.
-   Navigation to the settings shell.

Do not imply that mock workouts are real user data. Do not present
fabricated workout achievements as if they were imported.

## 7. Design system

### 7.1 Design tokens

Create a single source of truth for:

-   Colors.
-   Typography scale and font weights.
-   Spacing scale.
-   Border radii.
-   Elevation/shadow values.
-   Layout widths and responsive breakpoints where needed.
-   Icon sizes.
-   Component dimensions.

Avoid scattering raw hex colors, arbitrary spacing values and font sizes
across feature components.

Example token categories:

``` text
src/design-system/
├── tokens/
│   ├── colors.ts
│   ├── spacing.ts
│   ├── typography.ts
│   ├── radii.ts
│   └── elevation.ts
├── theme/
│   ├── light.ts
│   └── index.ts
└── typography/
    └── text-variants.ts
```

The exact token values should be based on the approved KUUVA UI
direction and refined in implementation. Do not treat illustrative
colors in this document as final brand specifications.

### 7.2 Theme

-   Implement the light theme first.
-   Keep theme access centralized.
-   Do not hard-code theme colors in screens.
-   Structure tokens so a dark theme can be introduced later without
    rewriting components.
-   Confirm text/background contrast for readability.

### 7.3 Typography

Define reusable text variants, for example:

-   Display / hero
-   Screen title
-   Section title
-   Body
-   Secondary body
-   Caption
-   Metric value
-   Metric label
-   Button label

Keep metric values visually prominent without making every screen look
like a dashboard.

### 7.4 Spacing and layout

-   Use a consistent spacing scale.
-   Respect safe areas and platform status/navigation areas.
-   Avoid fixed screen heights where content should scroll.
-   Ensure primary actions remain reachable on smaller devices.
-   Test long labels and larger system font settings.
-   Use responsive widths rather than assuming one device size.

## 8. Reusable UI components

Implement a small, purposeful component set. Avoid building a giant
component library before there are real use cases.

  Component           Responsibility
  ------------------- --------------------------------------------
  `Screen`            Standard safe-area and screen layout
  `AppText`           Typography variants
  `PrimaryButton`     Main action button
  `SecondaryButton`   Secondary action
  `IconButton`        Accessible icon action
  `AppCard`           Standard surface/card
  `SectionHeader`     Section title and optional action
  `EmptyState`        Empty-state icon/title/body/action
  `LoadingState`      Consistent loading presentation
  `ErrorState`        Recoverable error message and retry action
  `Divider`           Consistent separator
  `AppHeader`         Standard page header

Requirements:

-   Components must use design tokens.
-   Interactive components need accessible labels and roles.
-   Touch targets must be comfortable on both platforms.
-   Avoid deeply nested generic components with dozens of unrelated
    props.
-   Keep feature-specific presentation inside the feature unless reuse
    is demonstrated.

## 9. State and data conventions

### 9.1 UI state

Use the selected state library from Phase 0. The master blueprint
proposes Zustand for lightweight application/UI state.

Use it for state that genuinely needs to be shared across screens, such
as:

-   Onboarding completion state.
-   Local UI preferences.
-   Selected navigation-independent app state.

Do not place every component's local state into a global store.

### 9.2 Async state

Use the selected async/cache approach. The master blueprint proposes
TanStack Query for asynchronous data and synchronization conventions.

For Phase 1, use it only if there is a real asynchronous
fixture/data-loading use case. Do not add artificial network calls
simply to demonstrate a query library.

### 9.3 Mock data boundary

Create a clear boundary between UI and mock data.

-   Screens should consume a small repository/provider interface or
    fixture service, not import large fixture arrays directly.
-   Mock data must be deterministic.
-   Mark mock records clearly as sample data.
-   Do not make the mock provider look like a live HealthKit or Health
    Connect integration.
-   Phase 2 will replace or extend this boundary with the workout domain
    model and repositories.

### 9.4 Suggested interfaces

A lightweight interface can be used to prove dependency separation
without prematurely implementing the full Workout model:

``` ts
export type AppDataStatus = 'loading' | 'ready' | 'empty' | 'error';

export interface HomeSummary {
  sampleMode: boolean;
  recentItemCount: number;
}

export interface HomeDataProvider {
  getHomeSummary(): Promise<HomeSummary>;
}
```

This is only a Phase 1 example contract. Do not interpret it as the
final workout repository or domain schema.

## 10. Mock fixtures

Create a small set of realistic fixtures for visual development and
deterministic tests.

Suggested fixture scenarios:

1.  Running activity with distance, duration and heart-rate metrics.
2.  Cycling activity with distance, duration and elevation.
3.  Gym/strength activity with duration but no distance.
4.  Workout with some missing optional metrics.
5.  Empty dataset.
6.  Fixture loading failure.

At this phase these can be lightweight UI preview fixtures, not the
final normalized Workout model. Phase 2 defines the provider-independent
model and proper workout fixtures.

Rules:

-   Never represent missing metrics as zero.
-   Never imply sample data came from the user's health provider.
-   Keep fixtures out of production flows unless explicitly in a
    development/demo mode.
-   Include fixture metadata that makes their sample status clear.

## 11. Platform-specific implementation notes

### 11.1 Shared code

The following should remain shared:

-   Screen components and layout.
-   Design tokens and theme.
-   Navigation definitions where supported by the selected routing
    setup.
-   UI state conventions.
-   Mock data interfaces and fixtures.
-   Common loading, empty and error states.
-   Validation and formatting utilities that are platform-independent.

### 11.2 iOS

-   Verify safe-area handling.
-   Verify navigation and back behavior.
-   Check status bar and home-indicator spacing.
-   Ensure the UI works with iOS system text scaling.
-   Do not add HealthKit permissions or native HealthKit module code.

### 11.3 Android

-   Verify system navigation/gesture areas.
-   Verify status bar and edge-to-edge behavior with the selected SDK.
-   Check Android back behavior.
-   Test at least one compact emulator size.
-   Do not add Health Connect permissions or native Health Connect
    module code.

Platform-specific UI differences should be intentional and documented,
not accidental copies of platform behavior.

## 12. Accessibility and quality baseline

-   Use accessible roles and labels for controls.
-   Provide meaningful accessibility labels for icon-only buttons.
-   Ensure text contrast is readable.
-   Support system font scaling without clipping key content.
-   Do not communicate status using color alone.
-   Keep touch targets usable.
-   Ensure screen content has a sensible reading order.
-   Avoid unnecessary animation in the foundation screens.
-   Verify keyboard behavior for any input added in this phase.

## 13. Testing

### 13.1 Unit tests

Test:

-   Design token exports and theme configuration where useful.
-   Simple formatting helpers.
-   Onboarding state transitions.
-   Mock data provider behavior.
-   Home state mapping for loading, ready, empty and error results.

### 13.2 Component tests

Test:

-   Primary and secondary button interactions.
-   Empty state content and action.
-   Loading state rendering.
-   Error state retry callback.
-   App header behavior.
-   Basic accessibility labels and roles.

### 13.3 Navigation/workflow tests

Test:

-   Welcome → connect-source explanation.
-   Skip connection → main app.
-   Main app → settings.
-   Back navigation.
-   App launch when onboarding is already complete, using a
    deterministic test state.

### 13.4 Platform validation

Run the app on both iOS Simulator and Android Emulator.

Verify: - No platform-specific crash. - Layout remains usable on compact
and larger screens. - Navigation behavior is correct. - Safe areas are
respected. - Sample content is clearly identified. - No health
permission dialog appears.

## 14. Acceptance criteria

Phase 1 is complete only when:

1.  The same shared React Native app runs on iOS and Android.
2.  Navigation works across the initial onboarding and app-shell routes.
3.  The user can skip data connection and continue into the app.
4.  No mandatory account creation is present.
5.  No health permissions are requested.
6.  The approved light-theme visual direction is represented through
    centralized design tokens.
7.  Reusable components use those tokens.
8.  The home screen has a clear no-data/connection empty state.
9.  Mock data is deterministic and visibly marked as sample data.
10. Loading, empty and error states are implemented for the relevant
    data flow.
11. UI state and async data conventions are documented and used
    appropriately.
12. Accessibility baseline checks are completed.
13. Relevant unit, component and navigation tests pass.
14. iOS and Android builds remain healthy.
15. README or Phase 1 notes explain how to run the app and activate
    sample mode.

## 15. Out of scope

Do not implement in Phase 1:

-   Final Workout entity/schema.
-   Workout library and workout detail experience.
-   HealthKit or Health Connect adapters.
-   Real provider permissions or data access.
-   Data synchronization or duplicate detection.
-   Persistent workout database.
-   Template definitions or template catalogue.
-   Editor model or customization controls.
-   Static graphic rendering/export.
-   Animated video generation.
-   Backend, authentication, accounts or subscriptions.
-   Production analytics.

## 16. Risks and implementation guidance

  -----------------------------------------------------------------------
  Risk                    Impact                  Response
  ----------------------- ----------------------- -----------------------
  UI components import    Hard to replace mocks   Use a small
  fixture data directly   with repositories later provider/repository
                                                  boundary

  Global state becomes a  Tight coupling and      Keep local state local;
  dumping ground          difficult testing       globalize only shared
                                                  state

  Too many components are Slow development and    Build a small reusable
  created before use      inflexible abstractions set based on actual
                                                  screens

  Screens become visually Conflicts with the      Use restrained cards,
  busy                    established KUUVA       whitespace and clear
                          direction               hierarchy

  Mock data looks real    User confusion and      Clearly label
                          false data claims       sample/demo data

  Account flow is added   Contradicts the master  Keep onboarding
  by default              blueprint               account-free

  Health permissions are  Privacy and             Defer to native
  requested too early     product-flow problems   integration phases

  Only one platform is    Platform issues appear  Validate both platforms
  validated               later                   during this phase
  -----------------------------------------------------------------------

## 17. Handoff to Phase 2

Before Phase 2 begins, provide:

-   Navigation route map.
-   Design token and theme location.
-   Reusable component inventory.
-   UI state and async data conventions.
-   Mock fixture location and scenarios.
-   iOS and Android validation results.
-   Test and CI results.
-   Known visual or platform issues.
-   Any architecture decisions that differ from the master blueprint,
    with reasons.

Phase 2 will build the shared workout experience: the normalized
provider-independent Workout model, workout library, workout details,
fixture coverage and repository/data boundaries.

------------------------------------------------------------------------

## Phase 1 completion checklist

-   [ ] Phase 0 is complete.
-   [ ] Shared navigation is implemented.
-   [ ] Welcome screen is implemented.
-   [ ] Connect-source explanation screen is implemented without
    permissions.
-   [ ] Skip/continue-later path works.
-   [ ] Home app shell is implemented.
-   [ ] Settings shell is implemented.
-   [ ] Light theme and design tokens are centralized.
-   [ ] Typography and spacing conventions are defined.
-   [ ] Reusable UI components are implemented.
-   [ ] Mock data boundary is implemented.
-   [ ] Sample fixtures cover available and missing metric scenarios.
-   [ ] Loading, empty and error states are implemented.
-   [ ] Accessibility baseline is checked.
-   [ ] Unit, component and navigation tests pass.
-   [ ] iOS simulator validation passes.
-   [ ] Android emulator validation passes.
-   [ ] Documentation and Phase 2 handoff are complete.

**Phase status:** Do not mark complete until the shared app is
demonstrated on both platforms and all mandatory acceptance criteria are
met.
