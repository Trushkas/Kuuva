# Storyboard-to-app gap review

Date: 2026-12-04  
References: `storyboard/` mockups and implemented Expo routes/components.

## Summary

The storyboard is a product-level visual direction, not a pixel-level
implementation of the current app. The current app has the core static
workflow, but is materially behind the storyboard in information
architecture, visual hierarchy and media capabilities.

## Screen-by-screen gap

| Storyboard area      | Current app                              | Gap                                                                                                | Follow-on phase                |
| -------------------- | ---------------------------------------- | -------------------------------------------------------------------------------------------------- | ------------------------------ |
| Welcome / onboarding | Welcome copy and source connection       | Missing logo treatment, illustration/carousel, progress dots and branded CTA                       | Phase 11                       |
| Sign-up              | No account flow by design                | Conflicts with the account-free/local-first decision                                               | Conditional Phase 14           |
| Home dashboard       | Basic Home screen                        | Missing aggregate stats, recent activities, visual dashboard card and richer shell                 | Phase 11                       |
| Activities           | Functional list with filters/search      | Missing monthly summaries, richer row metrics and storyboard header/actions                        | Phase 11                       |
| Workout details      | Metric cards and create action           | Missing hero artwork, route map, splits, heart-rate chart and richer hierarchy                     | Phase 11 + 12                  |
| Template catalogue   | Three static template rows               | Missing visual preview grid, categories/packs and video indicators                                 | Phase 11 + 13                  |
| Customizer/editor    | Static title/accent/metric controls      | Missing live preview, map controls, motion controls, scene strip and playback                      | Phase 13                       |
| Export               | Static PNG render/save/share             | Missing video/GIF mode, orientation/resolution/quality controls and video export                   | Phase 13                       |
| Stories library      | No route/screen                          | Missing saved story cards, favorites, drafts and deleted items                                     | Conditional Phase 14           |
| Profile/settings     | Basic connection/privacy/build cards     | Missing profile header, stats and richer settings hierarchy; premium is unapproved                 | Phase 11, conditional Phase 14 |
| Brand system         | Functional light theme and purple accent | Current UI uses placeholders in places; storyboard has stronger logo, imagery and navigation shell | Phase 11                       |

## Product decisions

The storyboard's account, sign-in, premium and cloud-sync screens are not
automatically requirements. The current blueprint keeps KUUVA account-free
and local-first. Those screens need a separate product decision.

The map and animated-video screens are genuine capability gaps. Phase 9 has
only shared contracts so far, and current HealthKit/Health Connect adapters do
not import route coordinates.

## Recommended order

1. Phase 11: align navigation, shell and core screens.
2. Phase 12: add privacy-reviewed route acquisition and map rendering.
3. Phase 13: complete the video-story editor and native export pipeline.
4. Phase 14 only if accounts, Stories history, profile and monetization are
   approved.

## Flow-poster screen ownership

The `KUUVA Fitness App UI_UX Flow Poster.png` explicitly sequences:

1. Welcome
2. Onboarding
3. Sign up / log in
4. Permissions
5. Connect fitness apps
6. Home dashboard
7. Select workout
8. Add media
9. Template selection
10. Story editor
11. Customize
12. Preview/export settings
13. Export progress/completion
14. Template library
15. My Stories
16. Profile/settings

This sequence exposes two important constraints: the current app's account
free decision removes screen 03 from the required MVP path, while screens
08–13 depend on the unfinished Phase 9 native video pipeline. The screen
inventory is therefore split across Phases 11–14 instead of being treated as
one large UI rewrite.

## Definition of visual parity

Parity means matching the storyboard's information hierarchy, component
roles, navigation order, supported states and visual language. It does not
mean copying mockup photography, inventing unsupported data, or claiming
that account, route, premium or video capabilities work before their gates
pass.
