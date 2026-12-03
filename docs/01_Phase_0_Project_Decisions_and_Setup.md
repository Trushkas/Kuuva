# KUUVA --- Phase 0: Project Decisions & Setup

**Document:** Phase implementation guide\
**Phase:** 0 of 10\
**Focus:** Project decisions and setup\
**Expected outcome:** A version-controlled React Native project with a
verified baseline development build for both iOS and Android.\
**Status:** Ready for execution\
**Source of truth:** KUUVA Master Development Blueprint, Version 1.0

------------------------------------------------------------------------

## 1. Objective

Establish the technical and repository foundation for KUUVA before
implementing product screens or workout features.

At the end of this phase:

-   The KUUVA project name and application identifiers are recorded.
-   The Git repository and basic contribution/branching conventions
    exist.
-   React Native, TypeScript and the Expo development-build workflow are
    configured.
-   The project can be built and launched on both iOS and Android.
-   Type checking, linting, formatting and test commands are available.
-   A basic CI workflow runs the agreed static checks.
-   The initial architecture and dependency decisions are documented.
-   The project is ready for Phase 1: Shared Foundation.

Phase 0 proves the development environment and cross-platform build
path. It does not implement product screens, health integrations,
workout import, template editing or export.

## 2. Product and architecture constraints

All setup decisions must preserve these rules from the master blueprint:

1.  KUUVA is a fitness content creator. It imports completed workouts
    from existing providers; it is not a workout tracker.
2.  Build one shared React Native application for iOS and Android.
3.  Keep platform-specific capabilities behind native adapters and
    shared TypeScript contracts.
4.  Build and maintain both platforms from the beginning. Do not
    complete one platform and port it later.
5.  Use Expo development builds/prebuild with access to native iOS and
    Android projects. Expo Go is not sufficient for the planned
    HealthKit and Health Connect integrations.
6.  Keep the MVP local-first. A backend is not a Phase 0 dependency.
7.  Do not require account creation for the MVP.
8.  Do not add HealthKit or Health Connect permissions in Phase 0.
9.  Select and pin dependency versions only after checking current
    compatibility, maintenance, licensing and native build implications.
10. Keep sensitive health data, routes, tokens and secrets out of logs
    and source control.

## 3. Prerequisites

### 3.1 Accounts and access

-   Git hosting account. GitHub is the proposed option because the
    blueprint names GitHub Actions or an equivalent CI service.
-   Access to a Mac with a supported Xcode installation for iOS builds.
-   Google account and Android development environment for Android
    SDK/emulator access.
-   Apple Developer account if device signing or cloud distribution
    requires it. Local simulator builds can be prepared independently,
    subject to the installed Xcode setup.

### 3.2 Local development tools

Install and verify:

-   Git
-   Node.js LTS compatible with the selected Expo SDK
-   One package manager, such as npm
-   Xcode and iOS Simulator
-   Android Studio, Android SDK and an Android emulator
-   Watchman where required or recommended by the selected toolchain
-   A code editor such as Visual Studio Code

Do not copy version numbers from an old setup guide. Choose a currently
supported Node.js, React Native and Expo combination, then record the
exact versions in the repository.

### 3.3 Environment verification

Run and record:

``` bash
git --version
node --version
npm --version
```

On macOS:

``` bash
xcodebuild -version
```

For Android, verify that Android Studio can see the installed SDK and
that an emulator can start. Run the environment diagnostics applicable
to the selected React Native/Expo versions.

**Exit condition:** The machine can run the selected JavaScript
toolchain, an iOS simulator and an Android emulator. Record missing
prerequisites as blockers.

## 4. Decisions to record before scaffolding

Create `docs/decisions/0001-project-foundation.md` and record:

  -----------------------------------------------------------------------
  Decision                Proposed direction      Value to confirm
  ----------------------- ----------------------- -----------------------
  Product name            KUUVA                   Confirm spelling and
                                                  capitalization

  Mobile framework        React Native +          Confirm
                          TypeScript              

  Build workflow          Expo development builds Confirm compatible Expo
                          / prebuild with native  SDK
                          project access          

  Navigation              Expo Router             Confirm compatible
                                                  version

  Package manager         npm unless another is   Confirm
                          deliberately selected   

  Git host                GitHub (proposed)       Repository URL

  iOS bundle identifier   Reverse-DNS identifier  Must be chosen

  Android application ID  Reverse-DNS identifier  Must be chosen

  Minimum OS versions     Select from supported   Record selected values
                          framework/provider      
                          requirements            

  CI                      GitHub Actions or       Confirm
                          equivalent              

  App version             `0.1.0` for internal    Confirm convention
                          development, if desired 
  -----------------------------------------------------------------------

### 4.1 Application identifiers

Choose stable identifiers before creating development builds.

Examples below are placeholders only:

-   iOS bundle identifier: `com.<company-or-owner>.kuuva`
-   Android application ID: `com.<company-or-owner>.kuuva`

Do not use the example literally unless it is the intended permanent
identifier. Changing identifiers later can affect signing, app
distribution, deep links and service configuration.

Record the final iOS bundle identifier, Android application ID, app
display name (`KUUVA`), any selected URL scheme/deep-link prefix, and
ownership of the identifiers.

### 4.2 Dependency selection

The master blueprint proposes this baseline:

  -----------------------------------------------------------------------
  Area                                Proposed technology
  ----------------------------------- -----------------------------------
  App                                 React Native + TypeScript

  Build                               Expo development builds / prebuild

  Navigation                          Expo Router

  UI state                            Zustand

  Async/cache state                   TanStack Query

  Local database                      SQLite via a maintained React
                                      Native-compatible library

  Secure storage                      Keychain / Keystore through a
                                      maintained library

  Runtime validation                  Zod

  Static graphics                     React Native Skia

  Video (later phase)                 FFmpeg-based native integration or
                                      compatible maintained library

  Native iOS integration              Swift + HealthKit

  Native Android integration          Kotlin + Health Connect

  Testing                             Jest, React Native Testing Library,
                                      native tests and E2E tooling

  Quality                             ESLint, Prettier, TypeScript strict
                                      mode

  CI                                  GitHub Actions or equivalent
  -----------------------------------------------------------------------

**Phase 0 selection rule:** Do not install every proposed dependency
now. Install only what is needed to scaffold and validate the shared app
foundation. Evaluate database, rendering, video and provider-specific
libraries when their implementation phase approaches. This avoids
locking the project to libraries before compatibility and native
implications have been checked.

For each selected dependency, record its exact package/version, purpose,
compatibility with the selected React Native and Expo versions,
iOS/Android support, maintenance activity, license, native build
requirements and material alternatives considered.

## 5. Repository creation

### 5.1 Create the repository

Create a repository named `kuuva`.

Recommended initial settings:

-   Private during active development.
-   Default branch: `main`.
-   Protect `main` from direct pushes once collaboration or CI is
    established.
-   Add a `.gitignore` appropriate for Node, React Native, Expo, Xcode
    and Android Studio.
-   Do not commit signing keys, credentials, `.env` files containing
    secrets, generated build outputs or local machine configuration.

### 5.2 Initial branch convention

Keep the convention small:

-   `main`: stable, buildable project state.
-   `feature/<short-description>`: feature work.
-   `fix/<short-description>`: defect fixes.
-   `chore/<short-description>`: tooling and maintenance.

Use pull requests for changes entering `main` when working with
collaborators. Solo development can retain the same branch discipline
without unnecessary process overhead.

### 5.3 Initial repository files

Create:

``` text
kuuva/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   └── decisions/
│       └── 0001-project-foundation.md
├── .gitignore
├── .editorconfig
├── .prettierrc
├── eslint.config.js
├── package.json
├── package-lock.json
├── tsconfig.json
├── app.json
├── README.md
└── [generated Expo / React Native project files]
```

The exact generated files depend on the selected Expo SDK and project
template. Do not manually invent or replace framework-generated
configuration.

## 6. Scaffold the shared application

### 6.1 Create the project

Use the official Expo project creation workflow that matches the
selected, currently supported Expo SDK and TypeScript template. The
command and template can change between SDK releases, so follow current
official Expo instructions rather than hard-coding an outdated command
into this document.

During scaffolding:

-   Use `kuuva` as the project directory/name.
-   Select TypeScript.
-   Configure the agreed app display name.
-   Set the iOS bundle identifier and Android application ID.
-   Select Expo Router if it is part of the agreed baseline.
-   Ensure the project supports development builds and native project
    generation.
-   Commit the lockfile.

### 6.2 Configure TypeScript

Enable strict TypeScript checking. The project should catch unsafe
nullable assumptions, incompatible contracts and implicit `any` where
strict mode disallows it. Avoid using `any` to bypass setup problems.
Keep any genuine exception narrow and document why it exists.

### 6.3 Configure code quality

Set up:

-   ESLint with TypeScript and React Native/Expo-compatible rules.
-   Prettier for consistent formatting.
-   A shared editor configuration.
-   Consistent import and naming conventions.

Add scripts to `package.json` using the actual installed tools:

``` json
{
  "scripts": {
    "start": "<project start command>",
    "ios": "<iOS development command>",
    "android": "<Android development command>",
    "typecheck": "<TypeScript check command>",
    "lint": "<ESLint command>",
    "format": "<Prettier write command>",
    "format:check": "<Prettier check command>",
    "test": "<test runner command>"
  }
}
```

The values above are illustrative placeholders. Replace them with valid
commands generated for the selected toolchain. Do not leave placeholder
commands in the committed `package.json`.

## 7. Native project and development-build setup

### 7.1 iOS

-   Install and configure Xcode.
-   Confirm the selected Xcode version is supported by the chosen
    Expo/React Native toolchain.
-   Generate or configure the native iOS project using the selected Expo
    workflow.
-   Confirm the bundle identifier is correct.
-   Build and launch the app in an iOS Simulator.
-   Record signing requirements for physical-device builds.
-   Keep native project changes reproducible and documented.

Do not add HealthKit capability or health permission strings in this
phase. Those belong to the iOS integration phase after the shared
foundation is stable.

### 7.2 Android

-   Install Android Studio and the required SDK components.
-   Configure an emulator and verify that it boots.
-   Generate or configure the native Android project using the selected
    Expo workflow.
-   Confirm the application ID is correct.
-   Build and launch the app in the Android emulator.
-   Record local SDK or Gradle requirements not automatically handled by
    the project tooling.

Do not add Health Connect permissions or provider code in this phase.

### 7.3 Development builds

Create a development build for each platform using the selected Expo
development-build workflow.

Verify that the development app installs, launches, loads the JavaScript
bundle, supports Fast Refresh and can be rebuilt after a clean checkout.

**Important:** A successful Expo Go launch is not sufficient acceptance
for this project. The planned native integrations require development
builds and native project access.

## 8. Initial application shell

Phase 0 needs only a minimal app shell to prove the build. Do not
implement the actual KUUVA user experience yet.

The shell should contain:

-   A root application entry point.
-   A single placeholder screen showing `KUUVA`.
-   A small build/version label useful for internal verification.
-   No health-data permissions.
-   No account creation.
-   No backend calls.
-   No production workout data.

Use the selected navigation setup, but keep the initial route
intentionally simple. Phase 1 will implement the actual shared
navigation and design system.

## 9. Initial folder structure

Create only folders needed for Phase 0. This is the target direction
from the master blueprint, not a requirement to create empty directories
now.

``` text
kuuva/
├── app/                         # Expo Router routes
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
├── modules/
│   ├── healthkit/               # Later: native iOS HealthKit adapter
│   └── health-connect/          # Later: native Android Health Connect adapter
├── ios/
├── android/
├── assets/
├── docs/
└── tests/
```

Do not create empty feature modules simply to make the tree look
complete. Add each module when its phase begins.

## 10. CI baseline

Configure a basic CI workflow on the chosen Git host. For GitHub
Actions, the initial workflow should:

1.  Check out the repository.
2.  Set up the selected Node.js version.
3.  Install dependencies from the lockfile using the package manager's
    clean-install command.
4.  Run TypeScript type checking.
5.  Run ESLint.
6.  Run Prettier in check mode.
7.  Run the available automated tests.

The initial CI does not need to produce signed store builds. Native
build automation can be expanded after local builds are stable.

CI must fail if any required check fails. Do not suppress errors or make
all commands optional just to get a green checkmark.

## 11. Security and privacy baseline

Even though health integrations are not implemented yet:

-   Add `.env*` to `.gitignore`, with an explicit exception only for a
    safe example file such as `.env.example`.
-   Never commit API keys, signing credentials, OAuth tokens or private
    certificates.
-   Do not add analytics or crash reporting that collects health
    information by default.
-   Do not log workout records, precise GPS routes, tokens or other
    sensitive personal data.
-   Keep the MVP local-first; do not create a backend just for
    scaffolding.
-   Do not request health permissions during startup or Phase 0.
-   Document how local secrets and signing configuration are managed by
    developers.

## 12. Documentation to create

### 12.1 `README.md`

Include:

-   Product summary: KUUVA turns completed workout data into shareable
    graphics and videos.
-   Supported platforms: iOS and Android.
-   High-level architecture: shared React Native app, native provider
    adapters.
-   Prerequisites.
-   Setup and install instructions.
-   Commands to run iOS and Android development builds.
-   Typecheck, lint, format and test commands.
-   Environment configuration guidance.
-   Links to the master blueprint and phase documents.
-   Known setup limitations.

### 12.2 `docs/decisions/0001-project-foundation.md`

Record framework and Expo SDK versions, Node.js and package manager
versions, both app identifiers, navigation choice, minimum supported OS
decisions, CI provider and checks, dependency evaluation notes,
development-build procedure, and unresolved decisions with owners.

Avoid duplicating the master blueprint. It remains the stable product
and architecture reference.

## 13. Testing and verification

### 13.1 Repository and tooling

-   [ ] Fresh clone can install dependencies from the lockfile.
-   [ ] TypeScript strict type check passes.
-   [ ] ESLint passes.
-   [ ] Prettier check passes.
-   [ ] Test command executes successfully, even if the initial test
    suite is minimal.
-   [ ] No secrets or local machine artifacts are committed.
-   [ ] CI runs and reports the required checks.

### 13.2 iOS

-   [ ] Native iOS project is present or reproducibly generated.
-   [ ] App builds successfully for the selected simulator.
-   [ ] App installs and launches.
-   [ ] Placeholder KUUVA screen renders.
-   [ ] Development-build workflow is documented.
-   [ ] No HealthKit permissions or integration code has been introduced
    prematurely.

### 13.3 Android

-   [ ] Native Android project is present or reproducibly generated.
-   [ ] App builds successfully for the selected emulator.
-   [ ] App installs and launches.
-   [ ] Placeholder KUUVA screen renders.
-   [ ] Development-build workflow is documented.
-   [ ] No Health Connect permissions or integration code has been
    introduced prematurely.

### 13.4 Cross-platform consistency

-   [ ] Both platforms use the same shared application code.
-   [ ] No platform-specific implementation has leaked into shared UI
    unnecessarily.
-   [ ] Project can be rebuilt after a clean checkout.
-   [ ] Intentional platform differences are documented.

## 14. Acceptance criteria

Phase 0 is complete only when all mandatory criteria are met:

1.  The repository exists and contains the initial KUUVA project.
2.  Product name, bundle identifier and Android application ID are
    recorded.
3.  React Native + TypeScript project scaffolding is complete.
4.  Expo development-build/prebuild workflow is configured and
    documented.
5.  The app launches successfully on an iOS simulator.
6.  The app launches successfully on an Android emulator.
7.  TypeScript strict mode, linting and formatting are configured.
8.  Automated test and CI commands are configured and working.
9.  Dependency and architecture decisions are recorded.
10. README contains reproducible setup and run instructions.
11. No health provider integration, health permissions, backend
    dependency or mandatory account flow has been added.

**Phase 0 deliverable:** A clean, reproducible, cross-platform KUUVA
project foundation, not a partially implemented product.

## 15. Out of scope

Do not implement these items during Phase 0:

-   Onboarding or final UI screens.
-   Dashboard, workout history or workout details.
-   HealthKit integration or permissions.
-   Health Connect integration or permissions.
-   Strava OAuth or API integration.
-   Workout domain model implementation beyond a minimal placeholder
    needed by tooling.
-   Database schema or migrations.
-   Workout fixtures and import logic.
-   Template catalogue or editor.
-   Skia rendering or static image export.
-   Video rendering or FFmpeg integration.
-   Backend, user accounts, cloud sync or subscription handling.
-   Production analytics or health-data telemetry.

These belong to later phases in the master roadmap.

## 16. Risks and troubleshooting notes

  -----------------------------------------------------------------------
  Risk                    Impact                  Response
  ----------------------- ----------------------- -----------------------
  Expo SDK and React      Build failures or       Select a supported
  Native compatibility    unsupported native      version pair and pin it
  mismatch                dependencies            

  Expo Go used as the     Native integration      Validate with
  only validation path    requirements remain     development builds
                          unproven                

  Bundle ID/application   Expensive changes to    Confirm and record
  ID chosen casually      signing and             identifiers before
                          distribution later      builds

  Too many dependencies   Upgrade and native      Add dependencies when
  added immediately       compatibility burden    the relevant phase
                                                  needs them

  Only one platform       Cross-platform issues   Require iOS and Android
  tested                  appear late             baseline builds

  Local secrets committed Security and release    Use ignored local
                          risk                    environment files and
                                                  secure CI secrets

  Empty architecture      Repository clutter      Add modules
  folders created too     without working code    incrementally
  early                                           
  -----------------------------------------------------------------------

## 17. Handoff to Phase 1

Before starting Phase 1, provide:

-   Repository URL and default branch.
-   Confirmed iOS bundle identifier.
-   Confirmed Android application ID.
-   Selected React Native and Expo SDK versions.
-   Node.js and package manager versions.
-   iOS simulator build result.
-   Android emulator build result.
-   Development-build instructions.
-   CI workflow result.
-   List of dependencies installed and why.
-   Open technical decisions or blockers.

### Phase 1 should begin only after

-   Both platform builds are healthy.
-   A clean checkout can be installed and launched using the README.
-   Core quality checks pass locally and in CI.
-   Architecture decisions are documented.

Phase 1 will implement the shared application foundation: navigation,
design system, reusable components, app state conventions and
mock-data-driven screens.

------------------------------------------------------------------------

## Phase 0 completion checklist

-   [ ] Product name confirmed as KUUVA.
-   [ ] iOS bundle identifier selected and recorded.
-   [ ] Android application ID selected and recorded.
-   [ ] Git repository created.
-   [ ] Branching convention documented.
-   [ ] React Native + TypeScript project scaffolded.
-   [ ] Expo development-build workflow configured.
-   [ ] iOS simulator build and launch verified.
-   [ ] Android emulator build and launch verified.
-   [ ] TypeScript strict mode enabled.
-   [ ] ESLint and Prettier configured.
-   [ ] Test command configured.
-   [ ] CI checks configured and passing.
-   [ ] README setup instructions completed.
-   [ ] Architecture/dependency decision log completed.
-   [ ] No premature health permissions or provider integrations.
-   [ ] Phase 1 handoff information prepared.

**Phase status:** Do not mark complete until the acceptance criteria are
demonstrated on both platforms.
