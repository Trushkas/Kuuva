# KUUVA — Master Development Blueprint

**Document type:** Product and technical development master plan  
**Version:** 1.0  
**Status:** Initial development blueprint  
**Product:** KUUVA  
**Platforms:** iOS and Android  
**Primary implementation strategy:** Shared React Native application first, platform-native integrations second

---

## 1. Executive summary

KUUVA is a cross-platform fitness content creation app. It turns a user's completed workouts into attractive, shareable visual content.

KUUVA is **not** intended to be another workout tracker, training planner, fitness social network, or health dashboard. Its core job is to take workout information that users already record elsewhere and help them turn that information into polished graphics and animated videos.

Users should be able to:

1. Connect a supported fitness data source.
2. Import and browse completed workouts.
3. Select a workout.
4. Choose a visual template.
5. Customize the content and appearance.
6. Generate a static graphic or animated video.
7. Export it to their device or share it with another app.

The product should be local-first wherever practical. Workout data and generated media should remain on the device unless a feature explicitly requires a backend. KUUVA should request only the permissions it needs and explain why it needs them.

## 2. Product vision and positioning

### 2.1 Product vision

Make every workout easier to remember, celebrate and share.

### 2.2 Product positioning

**KUUVA is a fitness content creator that transforms workout data into beautiful graphics and animated videos.**

### 2.3 Target users

- Runners and cyclists who want attractive workout recaps.
- Gym users who want to share training achievements.
- Fitness enthusiasts who publish content on Instagram, WhatsApp and other social platforms.
- People who already use Apple Health, Android Health Connect or Strava and do not want to manually recreate their workout statistics.

### 2.4 Product principles

1. **Creator-first:** creation and export are the main experience.
2. **Import, don't replace:** use existing workout sources rather than building a competing tracker.
3. **Fast path to creation:** a user should be able to go from an imported workout to an export without navigating a complicated dashboard.
4. **Beautiful by default:** templates should produce strong results without requiring design skills.
5. **Cross-platform consistency:** the main product experience should be consistent on iOS and Android.
6. **Native where necessary:** HealthKit and Health Connect integrations must use their respective native APIs.
7. **Privacy-conscious:** minimize collection, retention and transmission of personal health data.
8. **Reliable exports:** generated images and videos must be saved and shared at the correct dimensions and quality.

## 3. Scope

### 3.1 Core MVP features

The first usable release should include:

- App onboarding and basic preferences.
- Platform-specific health data connection.
- Workout import and normalization.
- Workout history/list.
- Workout detail view.
- A small, high-quality set of static templates.
- Template customization, including supported text, colors and layout options.
- Static image rendering.
- Export to the device and native share sheet.
- Basic local persistence and import synchronization.
- Permission, empty, loading, error and unsupported-data states.
- Privacy information and a way to disconnect a data source.

### 3.2 Planned features after the first MVP

These should be considered in the architecture but need not block the first release:

- Animated video templates.
- Route maps and route styling.
- More advanced template editor.
- More activity types and richer workout metrics.
- Strava integration, subject to API approval and current terms.
- Premium templates or paid features.
- Cloud backup or account-based synchronization, if validated by product needs.
- Additional export formats and aspect ratios.
- Template packs and seasonal or event-based designs.

### 3.3 Explicitly out of scope initially

- Workout recording and live GPS tracking.
- Training plans or coaching.
- Social feed, followers, likes or comments.
- Nutrition logging.
- Competing with Strava or other fitness tracking platforms.
- Mandatory account creation.
- Uploading all health data to a KUUVA server.

## 4. Data source strategy

KUUVA should use a provider-independent internal workout model. Each integration maps its source data into this common model.

### 4.1 iOS: Apple HealthKit

- Use HealthKit through a native Swift module.
- Request only the read permissions required for supported workout features.
- Read workout records and associated metrics where available and authorized.
- Read route data only when the user grants the relevant permission and the source contains route information.
- Handle denied, restricted, unavailable and revoked permissions.
- Do not assume that every workout has every metric.

### 4.2 Android: Health Connect

- Use Android Health Connect through a native Kotlin module.
- Check Health Connect availability and version/support status at runtime.
- Request only the record types required for the feature.
- Handle installation/availability requirements, permission denial, revoked access and provider errors.
- Use supported read APIs and pagination/synchronization mechanisms.
- Do not depend on legacy Google Fit APIs as the primary Android integration.

### 4.3 Strava: optional secondary source

Strava may be added as an optional source after the HealthKit and Health Connect foundations are stable.

Before implementation:
- Review current Strava API terms and brand/display requirements.
- Confirm whether the proposed use case is eligible for API access and approval.
- Implement OAuth securely.
- Store tokens using secure platform storage.
- Respect rate limits, data restrictions, attribution and deletion requirements.
- Do not assume Strava approval or API access is guaranteed.

### 4.4 Source priority and duplicate handling

A user may have the same workout represented in more than one source. The app needs a duplicate detection strategy based on available identifiers and matching attributes such as start time, duration, activity type and distance.

Do not silently merge records that may be different workouts. Preserve source attribution and allow the product layer to choose which representation to show.

## 5. Cross-platform architecture strategy

The project must be organized so shared functionality is implemented once, while platform-specific capabilities are isolated behind interfaces.

### 5.1 Development order

**Stage A — Common application foundation**

Build the shared React Native application and platform-independent product features first:

- Navigation and screen structure.
- Design system and reusable components.
- App state and data fetching conventions.
- Domain models and validation.
- Local database and repositories.
- Workout list and workout detail using mock fixtures.
- Template catalogue and template configuration.
- Shared rendering contracts.
- Export workflow abstractions.
- Error handling, logging and tests.

At this stage, the app must run on both iOS and Android using mock workout data. The goal is to prove the shared product experience before adding native health integrations.

**Stage B — Native platform integrations**

Implement native modules separately:

- iOS Swift module for HealthKit.
- Android Kotlin module for Health Connect.
- Platform permission flows and settings handling.
- Mapping from provider records into the shared workout model.
- Platform-specific tests and device validation.

The native modules must expose a consistent TypeScript-facing interface to the shared app.

**Stage C — Real data and end-to-end workflows**

Connect the native providers to the shared repositories and screens. Validate importing, refreshing, deduplication, workout details, template rendering and export using real device data.

**Stage D — Advanced media and optional providers**

Add animated video generation, richer route rendering and optional Strava integration after the static-image workflow is dependable.

### 5.2 Architecture overview

```text
React Native UI (shared)
        |
        v
Application / Use-case layer (shared)
        |
        +-------------------------------+
        |                               |
        v                               v
Domain models and rules (shared)    Template / Export pipeline
        |                               |
        v                               v
Repository interfaces (shared)     Shared rendering definitions
        |
        +-------------------------------+
        |                               |
        v                               v
iOS HealthKit adapter              Android Health Connect adapter
(Swift native module)              (Kotlin native module)
        |                               |
        v                               v
Apple HealthKit                    Android Health Connect

Shared local persistence, preferences, cache and export history
```

### 5.3 Key architectural rule

UI components and business logic must not call HealthKit or Health Connect APIs directly. They must use shared interfaces and repositories.

The shared app should not contain platform-specific permission logic scattered across screens. Native behavior belongs in platform adapters, with a common TypeScript contract.

## 6. Recommended technology stack

The following is the proposed baseline. Versions should be selected and pinned at project initialization based on current stable compatibility.

| Area | Recommended technology | Purpose |
|---|---|---|
| Mobile app | React Native + TypeScript | Shared iOS and Android application |
| Build workflow | Expo development builds / prebuild, with native project access | Development workflow while retaining native module support |
| Navigation | Expo Router | File-based navigation |
| State | Zustand | Lightweight app/UI state |
| Server/cache state | TanStack Query | Async data and synchronization conventions |
| Local database | SQLite, using a maintained React Native-compatible library | Local workout and app data |
| Secure storage | iOS Keychain / Android Keystore through a maintained secure-storage library | Tokens and secrets |
| Validation | Zod | Runtime validation of external and persisted data |
| Static graphics | React Native Skia | High-quality template rendering |
| Video | FFmpeg-based native integration or a maintained compatible library | Animated video generation and encoding |
| Native iOS | Swift + HealthKit | Apple Health integration |
| Native Android | Kotlin + Health Connect | Android health data integration |
| Testing | Jest, React Native Testing Library, native tests, E2E tooling | Unit, component, integration and device testing |
| Quality | ESLint, Prettier, TypeScript strict mode | Code quality and consistency |
| CI | GitHub Actions or equivalent | Automated checks and build validation |

### 6.1 Expo and native code

Expo Go is not sufficient for the intended native HealthKit and Health Connect integrations. Use development builds and maintain access to the native iOS and Android projects.

Do not choose libraries solely because they work in Expo Go. Confirm compatibility with the selected React Native and Expo versions, both operating systems, architecture mode and build tooling.

### 6.2 Backend strategy

A backend is not required for the core MVP if workout import, template rendering and export are local-first.

Potential future backend responsibilities:
- Account and entitlement management, if accounts are introduced.
- Purchase validation and subscription state.
- Template catalogue delivery and remote configuration.
- Optional backup and cross-device synchronization.
- Crash/diagnostic aggregation, with appropriate privacy controls.

A possible future backend stack is NestJS, PostgreSQL and Prisma. This is a future option, not an MVP dependency.

## 7. Proposed application structure

A feature-oriented structure should keep shared code separate from native implementations.

```text
kuuva/
├── app/                         # Expo Router routes
│   ├── (onboarding)/
│   ├── (tabs)/
│   ├── workout/
│   ├── create/
│   └── settings/
│
├── src/
│   ├── app/                     # App configuration and providers
│   ├── components/              # Shared UI components
│   ├── design-system/           # Tokens, typography, spacing, themes
│   ├── features/
│   │   ├── onboarding/
│   │   ├── connections/
│   │   ├── workouts/
│   │   ├── templates/
│   │   ├── editor/
│   │   ├── export/
│   │   └── settings/
│   ├── domain/
│   │   ├── models/
│   │   ├── rules/
│   │   └── repositories/
│   ├── data/
│   │   ├── database/
│   │   ├── repositories/
│   │   ├── mappers/
│   │   └── fixtures/
│   ├── integrations/
│   │   ├── health/
│   │   └── sharing/
│   ├── rendering/
│   │   ├── scene/
│   │   ├── templates/
│   │   └── export/
│   ├── state/
│   ├── hooks/
│   ├── utils/
│   └── types/
│
├── modules/
│   ├── healthkit/               # Native iOS integration
│   └── health-connect/          # Native Android integration
│
├── ios/
├── android/
├── assets/
├── docs/
└── tests/
```

This is a proposed structure, not a requirement to create every folder immediately. Add folders when the corresponding phase begins.

## 8. Core domain model

Use normalized, provider-independent domain objects. Keep provider-specific payloads out of UI components.

### 8.1 Workout

Proposed fields:

| Field | Description |
|---|---|
| id | KUUVA internal stable identifier |
| source | `apple_health`, `health_connect`, `strava`, or `manual_fixture` |
| sourceWorkoutId | Original provider identifier, if available |
| activityType | Normalized activity category |
| title | Display title |
| startDate | Start timestamp with timezone context |
| endDate | End timestamp, if available |
| durationSeconds | Workout duration |
| distanceMeters | Distance, if available |
| activeEnergyKcal | Active energy, if available |
| totalEnergyKcal | Total energy, if available |
| averageHeartRate | Average heart rate, if available |
| maxHeartRate | Maximum heart rate, if available |
| elevationGainMeters | Elevation gain, if available |
| averagePace | Derived or source-provided pace |
| averageSpeed | Derived or source-provided speed |
| route | Optional route reference or route points |
| sourceMetadata | Minimal source-specific metadata needed for traceability |
| importedAt | Time imported into KUUVA |
| updatedAt | Last local update time |

Use nullable/optional fields for metrics that may not exist. Never fabricate missing values or display zero as though it were measured data.

### 8.2 Supporting entities

- **WorkoutSourceConnection:** provider, connection state, permission state, last sync time and user-visible status. Do not store secrets in ordinary database fields.
- **WorkoutRoute:** optional route points or a reference to locally stored route data.
- **TemplateDefinition:** template ID, version, supported activity types, required metrics, layout configuration and rendering metadata.
- **CreationProject:** selected workout, template, user customizations and output settings.
- **ExportRecord:** output type, dimensions, file reference, status, created date and error details where useful.
- **UserPreference:** units, preferred formats, theme and other local preferences.

### 8.3 Units and normalization

- Store distance internally in meters.
- Store duration internally in seconds.
- Store timestamps in a consistent UTC representation while preserving timezone context needed for display.
- Store energy in a consistent unit, preferably kilocalories.
- Store heart rate as beats per minute.
- Convert units for display based on user preference.
- Clearly distinguish source-provided metrics from metrics calculated by KUUVA.

## 9. Primary user journeys

### 9.1 First launch

1. User opens KUUVA.
2. Sees a short explanation of the product.
3. Chooses or is guided to connect a supported source.
4. Reads the relevant permission explanation.
5. Grants or declines permissions.
6. Arrives at the workout library or a helpful empty state.

Do not block the app entirely if the user declines health permissions. Explain what remains usable and provide a path to settings.

### 9.2 Import and browse workouts

1. App checks connection and permission status.
2. App reads available workout records within the supported scope.
3. Records are mapped to the common Workout model.
4. Records are deduplicated and stored locally.
5. User browses the workout list.
6. User opens a workout detail.

### 9.3 Create a static graphic

1. User selects a workout.
2. KUUVA shows templates compatible with that workout and available metrics.
3. User selects a template.
4. User customizes supported elements.
5. Renderer produces a preview.
6. User exports the image.
7. App saves the image or opens the native share sheet.

### 9.4 Create an animated video

Planned after static export is reliable:

1. User selects a compatible animated template.
2. User configures the content and animation options.
3. App renders frames or scenes.
4. Video encoder produces the output file.
5. User previews and exports/shares the video.

## 10. Template and rendering system

Templates are a core differentiator and should not be implemented as unrelated hard-coded screens.

### 10.1 Template definition

A template should describe:
- Unique template ID and version.
- Supported activity types.
- Required and optional metrics.
- Canvas dimensions and aspect ratio.
- Background and visual assets.
- Text fields and formatting.
- Layout constraints.
- Theme and customization options.
- Static or animated output capability.

### 10.2 Rendering principles

- Use a shared rendering contract.
- Keep workout data separate from visual layout.
- Templates should receive normalized data and user customization.
- Missing metrics should hide or adapt elements gracefully.
- Preview and exported output should match.
- Support common social dimensions through explicit export presets.
- Avoid low-resolution exports caused by simply capturing a small on-screen preview.

### 10.3 Static before video

Static graphics should be completed and validated first. They establish the template model, typography, layout engine, customization model and export pipeline. Animated video can then reuse the template and scene concepts.

## 11. Export and sharing

The export layer should support:
- Static image output, initially PNG and/or JPEG as appropriate.
- Configurable output dimensions and aspect ratios.
- Saving to the device media library with correct permissions.
- Native share sheet integration.
- Progress and cancellation where supported.
- Clear error messages for insufficient storage or permission failures.
- Temporary-file cleanup and sensible export history.

For video, also plan for encoding progress, cancellation, file-size constraints, frame rate, resolution, audio policy and device performance.

## 12. Privacy, permissions and security

Workout data is sensitive personal information. Privacy must be part of the architecture from the beginning.

Requirements:
- Ask for permissions only when the user reaches a feature that needs them.
- Explain the purpose of each requested permission.
- Read only the record types needed for KUUVA features.
- Do not upload health records by default.
- Store local data securely where appropriate.
- Store OAuth tokens and secrets only in secure platform storage.
- Provide a way to disconnect a source and explain the effect on locally imported data.
- Handle permission revocation and provider unavailability.
- Avoid logging raw health data, precise routes or tokens.
- Provide a privacy policy before public release.
- Define retention and deletion behavior before introducing accounts or cloud sync.
- Follow Apple App Store, Google Play, HealthKit and Health Connect policies current at implementation and release time.

## 13. Reliability and error handling

Design explicit states for:
- Provider unavailable.
- Permission not granted.
- Permission revoked.
- No workouts found.
- Workout has incomplete metrics.
- Workout import failed.
- Database read/write failure.
- Unsupported activity type.
- Template incompatible with workout.
- Rendering failed.
- Export permission denied.
- Insufficient storage.
- Video encoding failed or cancelled.

Errors should be actionable and should not cause the user to lose editor changes unnecessarily.

## 14. Testing strategy

### 14.1 Shared code tests

- Domain model validation.
- Unit conversion and derived metric calculations.
- Duplicate detection.
- Repository behavior.
- Template compatibility rules.
- Template configuration validation.
- Rendering layout and missing-data behavior.
- Export file naming and settings.

### 14.2 Component and workflow tests

- Onboarding.
- Connection states.
- Workout list and detail.
- Template selection.
- Editor customization.
- Static preview.
- Export and share flow.
- Empty and error states.

### 14.3 Native tests

**iOS**
- HealthKit availability.
- Permission request and denial.
- Workout query behavior.
- Route access and missing route behavior.
- Permission revocation and background/foreground transitions.

**Android**
- Health Connect availability and provider status.
- Permission request and denial.
- Workout record query and pagination.
- Missing record types and optional metrics.
- Permission revocation and app resume behavior.

### 14.4 Device validation

Test on real iOS and Android devices. Simulators/emulators are useful for UI and many tests, but must not be treated as sufficient proof of health-provider integration or media performance.

## 15. Development phases — high-level roadmap

Detailed phase documents will be created separately. This section defines the intended sequence and dependencies.

| Phase | Focus | Main outcome |
|---|---|---|
| 0 | Project decisions and setup | Repository, tooling, app IDs, baseline build |
| 1 | Shared foundation | App runs on iOS and Android with navigation, design system and mock data |
| 2 | Shared workout experience | Workout library, workout details and normalized domain model |
| 3 | Shared creation foundation | Template catalogue, editor model and static preview using fixtures |
| 4 | Shared static export | Reliable image rendering, save and share |
| 5 | iOS native integration | HealthKit adapter, permissions and real workout import |
| 6 | Android native integration | Health Connect adapter, permissions and real workout import |
| 7 | Cross-platform integration | Real-data workflows, deduplication, synchronization and parity |
| 8 | Quality and MVP release | Accessibility, privacy, performance, testing, store readiness |
| 9 | Animated video | Video templates, rendering and encoding |
| 10 | Optional integrations and growth | Strava subject to approval, more templates and future premium/cloud features |

### 15.1 Required order

The first development milestone must prove that the shared app works on both platforms without health integrations. Native integrations are then added behind stable interfaces.

Do not build the iOS app completely and then port it to Android. Do not build Android first and treat iOS as a later conversion. Maintain both platform builds throughout development.

## 16. Definition of done

A feature is not complete merely because its screen appears.

Each feature should meet applicable criteria:
- TypeScript types and validation are in place.
- Shared logic is not duplicated across platforms.
- Native logic is isolated in the correct adapter.
- Loading, empty, success and failure states are handled.
- Accessibility labels and sensible touch targets are provided.
- Unit/component/integration tests are added where appropriate.
- iOS and Android builds remain healthy.
- No secrets or sensitive health data are exposed in logs.
- Acceptance criteria are demonstrated on target platforms.
- Documentation is updated where architecture or behavior changes.

## 17. Engineering conventions

- TypeScript strict mode.
- Prefer small, feature-oriented modules.
- Keep UI, domain logic, data access and native integration separate.
- Use dependency inversion for provider integrations.
- Avoid direct native calls from UI components.
- Keep external provider payloads at the integration boundary.
- Use explicit migrations for local database changes.
- Use stable identifiers and idempotent import operations.
- Pin dependency versions and record upgrade decisions.
- Do not add a dependency without checking maintenance, compatibility, licensing and native build implications.
- Use mock fixtures for deterministic shared development and tests.
- Keep platform-specific differences documented and intentional.

## 18. Risks and decisions to validate

| Risk / open decision | Why it matters | Planned response |
|---|---|---|
| HealthKit and Health Connect data differences | Metrics and record availability differ | Normalize with optional fields and provider-specific mappers |
| Permissions and privacy policies | Health data is sensitive and policy-controlled | Implement least-privilege access and policy review |
| Expo/native module compatibility | Native integrations require native builds | Validate toolchain and libraries at project setup |
| Strava API approval and terms | Access and permitted use may be restricted | Treat Strava as optional until eligibility is confirmed |
| Video performance | Encoding can be resource-intensive | Ship static graphics first and benchmark on real devices |
| Duplicate workouts | Multiple providers may expose the same activity | Define deterministic matching and preserve source attribution |
| Template complexity | Arbitrary editing can expand scope quickly | Start with constrained, high-quality templates |
| Cloud/account scope | Adds cost, security and privacy obligations | Keep MVP local-first unless a validated need emerges |

## 19. Project setup checklist

Before implementation begins:
- [ ] Confirm product name spelling: KUUVA.
- [ ] Choose bundle identifier and Android application ID.
- [ ] Create Git repository and branching conventions.
- [ ] Select compatible React Native / Expo versions.
- [ ] Confirm native development environment for Xcode and Android Studio.
- [ ] Create development builds for both platforms.
- [ ] Establish TypeScript, linting, formatting and test commands.
- [ ] Add CI checks for typecheck, lint and tests.
- [ ] Create mock workout fixtures for several activity types and missing-metric cases.
- [ ] Define initial normalized Workout schema.
- [ ] Confirm local database library and migration approach.
- [ ] Confirm graphics rendering approach and validate a simple cross-platform export.
- [ ] Review HealthKit and Health Connect requirements before requesting permissions.
- [ ] Create a decision log for architecture and dependency choices.

## 20. How to use this blueprint

This file is the stable project overview and architectural reference. It is not intended to be followed as one giant implementation task.

For each phase, create a separate Markdown implementation document that contains:
1. Phase objective and scope.
2. Prerequisites and dependencies.
3. Exact implementation tasks in execution order.
4. Files/modules expected to be created or changed.
5. Platform-specific notes.
6. Data contracts and API/native interfaces.
7. Testing instructions.
8. Acceptance criteria.
9. Out-of-scope items.
10. Completion checklist and handoff notes.

The phase documents must preserve the shared-first, native-second strategy defined here. If implementation reveals a necessary architecture change, update this master blueprint and record the reason rather than silently diverging.

---

**End of Master Development Blueprint**
