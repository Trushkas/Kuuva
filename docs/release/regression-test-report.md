# KUUVA regression test report

Status: in progress  
Build under review: 0.1.0 development

## Automated baseline

| Check                   | Result                       |
| ----------------------- | ---------------------------- |
| TypeScript              | Pass                         |
| ESLint                  | Pass                         |
| Prettier                | Pass                         |
| Phase 1–7 tests         | 26 passed at Phase 7 handoff |
| Expo iOS/Android export | Pass at Phase 7 handoff      |
| Android debug build     | Pass at Phase 7 handoff      |

## Manual device matrix

| Case                           | iPhone  | Android | Notes                                              |
| ------------------------------ | ------- | ------- | -------------------------------------------------- |
| Fresh install and onboarding   | Pending | Pending | Use a clean app install                            |
| Permission grant               | Pending | Pending | Record provider/app versions                       |
| Permission denial and recovery | Pending | Pending | Do not infer HealthKit denial from empty results   |
| Import and refresh             | Pending | Pending | Include repeated refresh                           |
| Detail → template → editor     | Pending | Pending | Regression fixed: all screens use local repository |
| Render → save → share          | Pending | Pending | Capture output dimensions                          |
| Force-close and relaunch       | Pending | Pending | Verify onboarding and imported data persistence    |
| Permission revocation          | Pending | Pending | Verify settings guidance                           |

No physical-device case is marked complete until device model, OS, build,
date and evidence are recorded.
