# KUUVA — Phase 11: Storyboard parity and product shell

**Focus:** Bring the shared UI and navigation in line with the approved
storyboard while preserving account-free local-first behavior.

## Objective

Replace the foundation-style screens with the storyboard's coherent KUUVA
shell: branded onboarding, dashboard, activities, workout details, template
catalogue and settings. This phase does not add accounts, cloud sync, route
acquisition or video encoding.

## Scope

- Establish shared logo, color, type, spacing, icon and illustration tokens.
- Add a consistent bottom navigation model for Home, Workouts, Create,
  Stories (feature-gated) and Profile/Settings as approved.
- Rework onboarding into a branded welcome and connection journey.
- Rework Home into dashboard stats, recent activities and create-story CTA.
- Rework workout history into grouped summaries, filters and richer rows.
- Rework workout details with a storyboard-compatible hero and metric layout.
- Rework template selection into visual cards, categories and compatibility
  explanations using versioned template definitions.
- Rework Settings using the storyboard hierarchy without implying unsupported
  providers or accounts.
- Add accessibility, loading, empty, error and responsive states.

## Explicitly deferred

- Apple/Google/email sign-in, premium purchases and cloud data.
- Real route map rendering and animated video export.

## Acceptance criteria

- [ ] Core routes match the storyboard direction on iOS and Android.
- [ ] Unsupported capabilities are not presented as available.
- [ ] Static workout-to-template-to-export remains functional.
- [ ] Imported workouts and fixtures use the same UI.
- [ ] Accessibility and responsive checks pass for redesigned screens.

## Storyboard-derived screen specification

The flow poster defines a 16-screen journey. Phase 11 owns screens 01–07,
09, 14 and 16 as shared UI work; screens 08 and 10–13 are handed to Phase 13. The source references are the images in `storyboard/`.

### 01–02: Welcome and onboarding carousel

Reference: `Kuuva Fitness Welcome Screen.png`, `KUUVA Activity Story
Onboarding.png`.

- Use a branded KUUVA mark at the top/hero rather than the current text-only
  treatment.
- Add three deterministic onboarding slides: create fitness stories, connect
  data privately, and turn a workout into a shareable creation.
- Add progress dots, `Get Started`/`Next`, `Skip`, and returning-user behavior.
- Preserve the account-free path; the storyboard's `Log in` affordance is
  hidden until Phase 14 is approved.
- Provide reduced-motion behavior for slide transitions and meaningful labels
  for the dots and buttons.

### 03–05: Permissions and provider connection

Reference: `KUUVA Fitness Data Connection Screen.png`, `KUUVA Activity Story
Onboarding.png`.

- Separate the rationale screen from the native permission prompt.
- Show only the provider available on the current platform; do not present
  Apple Health and Health Connect as selectable on the same device.
- Use cards for provider name, supported data categories, connection state,
  skip action and privacy explanation.
- Add explicit states for unavailable, denied, restricted, connected, empty
  and retrying.
- After a successful import, show the connected-workout confirmation screen
  with the most recent activities and a `Create My First Story` action.

### 06: Home dashboard

Reference: `KUUVA Fitness Stories Dashboard.png`.

- Header: KUUVA mark, notification affordance only if notifications exist, and
  a non-account avatar placeholder if profile is not approved.
- Hero: `Your Fitness Stories`, supporting sentence, and a privacy-safe stats
  card for workout count, distance, calories and duration.
- Recent activity rows: icon, title, local date/time, primary metric, duration
  and navigation affordance.
- Create-story card: visual treatment, concise CTA and a route to workout
  selection.
- Empty state: explain that no workouts are available and link to connection.
- Keep sample fixtures visibly marked as sample/development data.

### 07: Workout selection / activities

Reference: `KUUVA Activities Workout History.png`, `KUUVA Fitness App UI_UX
Flow Poster.png`.

- Add the storyboard category chips: All, Run, Gym, Cycle, Walk, Other.
- Group records by month and show monthly count plus aggregate distance and
  calories only when those aggregates are valid.
- Row layout: activity icon/color, title, local date/time, distance or `—`,
  duration, calories where available, and a detail chevron.
- Search and filter controls must preserve the current query when navigating
  back from details.
- Never render missing distance/calories as zero.

### 09: Template catalogue entry

Reference: `KUUVA Morning Run Templates.png`, `KUUVA Cinematic Run Templates.png`.

- Use a two-column preview grid rather than plain rows.
- Add pack chips such as All, Cinematic, Stats, Minimal and Dynamic.
- Each card needs preview image, template name, supported activity hint,
  required-data warning, selected state and a preview/play affordance when
  the template is animated.
- Keep static and video capability visibly distinct until Phase 13 ships
  video end to end.

### 14 and 16: Template library and settings/profile shell

Reference: `KUUVA My Stories Library.png`, `KUUVA Profile & Settings Dashboard.png`.

- Phase 11 may add the navigation placeholders and information hierarchy,
  but must not invent account statistics, premium entitlements or cloud data.
- Settings rows should cover source connections, privacy/data, export defaults,
  app settings and help; unsupported rows are omitted or feature-gated.

## Required implementation artifacts

- Screen inventory with route names and ownership.
- Reusable `BrandHeader`, `StatSummaryCard`, `ActivityRow`, `TemplateCard`,
  `CategoryChip`, `EmptyState` and `SectionHeader` components.
- Light-theme tokens for the storyboard's purple/orange accent treatment,
  surfaces, borders, shadows and typography hierarchy.
- Screenshot evidence at small and large supported iPhone/Android sizes.
