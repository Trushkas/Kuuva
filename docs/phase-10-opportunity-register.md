# Phase 10 opportunity register

Status: initial register  
Date: 2026-12-04

| Capability                 | User problem                                              | Benefit                                   | External dependency                              | Privacy / policy impact                                     | Decision                                                     |
| -------------------------- | --------------------------------------------------------- | ----------------------------------------- | ------------------------------------------------ | ----------------------------------------------------------- | ------------------------------------------------------------ |
| Strava import              | Some users keep workouts in Strava                        | Broader source coverage                   | Strava OAuth, API approval and policy compliance | OAuth tokens, provider data rules, attribution and deletion | Conditional go: evaluate only; no production integration yet |
| More activity types        | Current templates cover a bounded set of normalized types | More useful stories for supported records | Provider field availability                      | New metrics and semantics must be documented                | Proceed after provider coverage audit                        |
| Curated template packs     | Users need more visual choices                            | More creation variety                     | Design and QA capacity                           | Template metadata and optional paid labels later            | Proceed selectively                                          |
| Additional export presets  | Users may need landscape or higher-quality output         | Better destination fit                    | Stable image/video pipelines and device testing  | File size and metadata review                               | Defer until Phase 9 export is reliable                       |
| Premium templates          | Potential monetization                                    | Sustainable design investment             | Store billing and entitlement validation         | Purchase, refund and entitlement data                       | Defer; no product decision yet                               |
| Accounts/cloud backup      | Users may want cross-device projects                      | Backup and continuity                     | Auth, backend, sync and support ownership        | Cloud health/project data and deletion obligations          | Defer; local-first remains default                           |
| Privacy-reviewed analytics | Need to understand funnel reliability                     | Evidence-based UX improvement             | Analytics SDK and consent review                 | Must exclude health data, routes and identifiers            | Define events only; no SDK yet                               |

## Current priority

1. Complete activity/provider coverage audit.
2. Keep Strava at conditional-go until eligibility and approval are confirmed.
3. Add only curated templates that work with existing normalized data.
4. Defer cloud, accounts and monetization until a validated user need exists.
