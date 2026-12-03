# ADR 0001: Project foundation

**Status:** Implemented locally; platform validation pending
**Date:** 2026-12-03

## Decision

KUUVA will use a shared React Native + TypeScript application created with
Expo development builds and Expo Router. The project remains local-first and
does not include health-provider permissions, backend calls, account creation,
or sensitive-data collection in Phase 0.

## Recorded choices

| Area                   | Choice                                                                     |
| ---------------------- | -------------------------------------------------------------------------- |
| Product name           | KUUVA                                                                      |
| App version            | 0.1.0                                                                      |
| Framework              | React Native + TypeScript                                                  |
| Build workflow         | Expo development builds / prebuild                                         |
| Navigation             | Expo Router                                                                |
| Package manager        | pnpm 10 (available in the workspace; lockfile to be generated)             |
| iOS bundle identifier  | `com.trush.kuuva` (provisional owner namespace)                            |
| Android application ID | `com.trush.kuuva` (provisional owner namespace)                            |
| URL scheme             | `kuuva`                                                                    |
| Theme                  | Light-first                                                                |
| CI                     | GitHub Actions                                                             |
| Minimum OS versions    | To be confirmed after the Expo SDK and native provider compatibility audit |

## Dependency evaluation

The initial dependency set is intentionally small: Expo, Expo Router, React
Native safe-area/navigation support, TypeScript, ESLint, Prettier and Jest.
Zustand, TanStack Query, SQLite, secure storage, Skia, video tooling and health
provider libraries are deferred until their implementation phases require them.
This keeps native compatibility and maintenance decisions close to the feature
that needs each dependency.

The package versions are pinned in `package.json` at the current scaffold
baseline. They must be resolved and locked by the selected package manager
before a build is accepted.

## Development build procedure

1. Install dependencies with `pnpm install`.
2. Generate native projects with `pnpm exec expo prebuild` when native folders
   are needed.
3. Build and launch iOS with `pnpm ios` and Android with `pnpm android`.
4. Use `pnpm start` for the development-client JavaScript bundle.

Expo Go is not the acceptance path because later HealthKit and Health Connect
work requires native project access.

## Open decisions / owners

- Confirm the permanent company/owner namespace for both application IDs.
- Confirm the Expo SDK / React Native compatibility pair after dependency
  installation and a clean native prebuild.
- Select minimum iOS and Android versions after the native provider audit.
- Add the repository remote and protect `main` when the Git host is chosen.

## Verification status

- Dependency lockfile generated with pnpm.
- Expo prebuild generated `ios/` and `android/` successfully.
- TypeScript, ESLint, Prettier and the smoke test pass locally.
- Full Xcode 27.2 is active and iOS 27.2 simulator runtimes are available.
  CoreSimulator requires host access from sandboxed Codex commands.
- Android SDK is installed at `$HOME/Library/Android/sdk`; Codex shells need
  `ANDROID_HOME`, `ANDROID_SDK_ROOT` and `PATH` exports before Android builds.
  The `Pixel_10` AVD is present.
- Git initialization is pending because the managed workspace does not permit
  creating the `.git` directory from this session.

## Privacy constraints

No health permissions, HealthKit/Health Connect code, backend, analytics,
tokens, signing credentials or workout data are included in this foundation.
