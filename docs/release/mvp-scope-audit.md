# KUUVA MVP scope audit

Status: in progress  
Started: 2026-12-04  
Build: 0.1.0 (development)

## Scope

The MVP is an account-free, local-first workflow that imports completed
workouts from Apple Health or Health Connect, lets the user choose and
customize a static template, and saves or shares a rendered image.

## Current audit

| Journey         | Current implementation                                                  | Status                                        | Evidence / follow-up                                     |
| --------------- | ----------------------------------------------------------------------- | --------------------------------------------- | -------------------------------------------------------- |
| First launch    | Welcome and optional source connection; no account required             | Pass in code review                           | `app/(onboarding)`                                       |
| Return launch   | Completion flag is persisted and routes to Home                         | Pass in code review                           | `src/storage/appStorage.ts`, `app/index.tsx`             |
| Connect source  | Platform-specific native adapter and shared sync coordinator            | Needs physical-device evidence                | Test on one iPhone and one Android device                |
| Browse workouts | Local repository, filters, refresh, source-preserving imports           | Pass after Phase 8 repository fix             | List/detail/editor/export now share the local repository |
| Inspect workout | Optional metrics are omitted when unavailable                           | Needs device evidence                         | Verify HealthKit and Health Connect records              |
| Create story    | Compatible template selection and customization                         | Pass in automated coverage; device QA pending | Verify imported workout IDs end-to-end                   |
| Export image    | PNG render, Photos save, native share                                   | Device QA pending                             | Verify permissions, cancellation and retry               |
| Manage data     | Connection review exists; deletion/disconnect controls are not complete | Blocked                                       | Implement explicit lifecycle controls before release     |

## Release blockers

1. Physical iOS and Android end-to-end evidence is still missing.
2. Local data is persisted as a JSON document, but there is no explicit
   schema version or migration mechanism.
3. Settings does not yet provide distinct disconnect and local-data deletion
   actions.
4. Signed release artifacts and current store disclosures are not prepared.
