# Mostra

Mostra turns completed workout data into shareable graphics and videos. It is a
shared React Native application for iOS and Android; provider-specific health
integrations will be isolated behind native adapters in later phases.

## Phase 0 foundation

The current foundation contains a minimal Expo Router shell with a light Mostra
placeholder screen, strict TypeScript configuration, linting, formatting,
testing and a GitHub Actions quality workflow. It does not request health
permissions, create accounts, call a backend or include production workout
data.

## Prerequisites

- Node.js compatible with the pinned Expo SDK
- pnpm 10
- Xcode and an iOS Simulator for iOS development
- Android Studio, Android SDK and an emulator for Android development

On this machine, the Android SDK is installed at
`$HOME/Library/Android/sdk`. If Android commands are not found in a shell,
export the SDK paths before running them:

```bash
export ANDROID_HOME="$HOME/Library/Android/sdk"
export ANDROID_SDK_ROOT="$ANDROID_HOME"
export PATH="$ANDROID_HOME/platform-tools:$ANDROID_HOME/emulator:$PATH"
```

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
the acceptance path for Mostra because later phases require native integrations.

## Project references

- [Master development blueprint](docs/00_Master_Development_Blueprint.md)
- [Phase 0: Project Decisions & Setup](docs/01_Phase_0_Project_Decisions_and_Setup.md)
- [Phase 1: Shared Foundation](docs/02_Phase_1_Shared_Foundation.md)
- [Foundation ADR](docs/decisions/0001-project-foundation.md)

## Known limitations

The lockfile and native `ios/` and `android/` projects are generated. The
Android SDK and `Pixel_10` emulator are installed locally, but Codex shells do
not automatically inherit the Android environment variables; export the paths
shown above before Android validation. Full Xcode 27.2 and iOS 27.2 simulator
runtimes are installed; sandboxed shell checks may need host access to reach
CoreSimulator.
