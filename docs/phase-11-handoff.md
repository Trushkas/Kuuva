# Phase 11 handoff: storyboard parity and product shell

## Delivered

- Added a reusable branded KUUVA header and visual summary card.
- Reworked Home into a dashboard-style hierarchy with workout totals,
  recent activities and a create-story CTA.
- Added a five-tab shell: Home, Workouts, Create, Stories and Profile.
- Added a Create entry screen that routes users directly to workout selection.
- Added a Stories placeholder that clearly communicates the durable library is
  not yet shipped.
- Updated Activities and Profile/Settings headings and branding treatment.
- Replaced the mocked Home summary with persisted local workout aggregates.
- Added the supplied Winding Road K logo to the shared branded shell.
- Added Apple Health route authorization and HealthKit workout-route import,
  including GPS points and an honest workout-detail route preview.
- Added a three-step branded onboarding carousel with progress controls,
  skip behavior and reduced-motion-safe deterministic transitions.
- Added provider-specific connection states and a post-import confirmation
  screen with a first-story entry point.
- Added storyboard-style activity filters, monthly grouping and valid-only
  monthly distance/calorie summaries.
- Added a responsive template-card grid with pack filters, compatibility
  warnings and static/video capability labels.
- Kept account, premium, route and video functionality explicitly gated.

## Verification

- TypeScript: passed.
- ESLint: passed.
- Prettier: passed.
- Automated tests: 31 passed.

## Remaining Phase 11 work

- Capture iOS and Android visual QA evidence at supported screen sizes.
- Run VoiceOver/TalkBack and increased-text-size validation.

Native route verification remains device-dependent: the iPhone must have a
HealthKit workout with route data and the user must grant workout-route read
permission. Android remains on its separate Health Connect integration path.
