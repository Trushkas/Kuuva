# KUUVA

KUUVA turns completed workout data into shareable graphics and videos. It is a
shared React Native application for iOS and Android; provider-specific health
integrations will be isolated behind native adapters in later phases.

## Phase 0 foundation

The current foundation contains a minimal Expo Router shell with a light KUUVA
placeholder screen, strict TypeScript configuration, linting, formatting,
testing and a GitHub Actions quality workflow. It does not request health
permissions, create accounts, call a backend or include production workout
data.

## Prerequisites

- Node.js compatible with the pinned Expo SDK
- pnpm 10
- Xcode and an iOS Simulator for iOS development
- Android Studio, Android SDK and an emulator for Android development

## Setup

```bash
pnpm install
pnpm typecheck
pnpm lint
pnpm format:check
pnpm test
```

## Development builds

```bash
pnpm exec expo prebuild
pnpm ios
pnpm android
pnpm start
```

`pnpm ios` and `pnpm android` use native development builds. Expo Go is not
the acceptance path for KUUVA because later phases require native integrations.

## Project references

- [Master development blueprint](docs/00_Master_Development_Blueprint.md)
- [Phase 0: Project Decisions & Setup](docs/01_Phase_0_Project_Decisions_and_Setup.md)
- [Phase 1: Shared Foundation](docs/02_Phase_1_Shared_Foundation.md)
- [Foundation ADR](docs/decisions/0001-project-foundation.md)

## Known limitations

The lockfile and native `ios/` and `android/` projects are generated. This
environment has Node.js and pnpm, but only Xcode Command Line Tools (not the
full Xcode app) and no Android SDK/`adb`, so simulator/emulator builds remain
verification steps for a machine with the full mobile toolchain.
