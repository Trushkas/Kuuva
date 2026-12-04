# KUUVA — Phase 12: Route data and map experience

**Focus:** Make route-dependent storyboard screens truthful and useful.

## Objective

Add a privacy-reviewed route pipeline from supported providers through local
storage, normalized rendering geometry and a map surface used by workout
details and future animated stories.

## Scope

- Confirm HealthKit route authorization and Health Connect route availability.
- Add route-point contracts, validation, bounded reads and local persistence.
- Preserve source route identity and never log coordinates.
- Add versioned route migrations and interrupted-import recovery.
- Implement a documented map source or local vector fallback with attribution.
- Render route bounds, start/finish markers and a static route preview.
- Handle missing route, insufficient points, invalid geometry and denial.
- Add route deletion/disconnect behavior to lifecycle documentation.

## Explicitly deferred

- Satellite imagery until licensing and privacy review are complete.
- Live navigation, workout recording and remote route rendering.

## Acceptance criteria

- [ ] A real route imports on each supported platform or the limitation is
      documented.
- [ ] Workout details show a stable map or an honest unavailable state.
- [ ] Geometry is simplified without mutating source data.
- [ ] Coordinates never appear in logs, analytics or release evidence.
- [ ] Route-dependent templates are disabled without route data.
- [ ] Save, disconnect and delete behavior is tested.

## Storyboard-derived route experience

Reference screens: `KUUVA Morning Run Details.png`, `KUUVA Morning Run
Customizer.png`, `Cinematic Morning Run Story Editor.png`, and `KUUVA
Export Journey UI.png`.

### Route acquisition contract

Extend the provider payloads without changing the normalized workout summary
semantics:

- `points`: latitude, longitude, optional elapsed time and optional elevation.
- `sourceRouteId`: provider-scoped identifier when available.
- `authorization`: distinguish unavailable, denied, restricted and granted.
- `pointCount` and distance are derived only from valid source points.
- Route reads remain bounded and cancellable.

The original route payload must be stored or discarded as one operation; a
failed route write must not leave a workout claiming that a route is complete.

### Workout details map

The storyboard details screen requires:

- Hero area with activity image/gradient and workout title/date.
- Four-up metric summary that collapses gracefully on narrow screens.
- Static map card with light/dark/minimal styles, route line, start/finish
  markers, fit-to-route control and an unavailable state.
- Optional splits and heart-rate sections only when the provider returns the
  underlying samples; do not derive a chart from a single average value.
- Create Story CTA remains reachable when route access is denied.

### Route processing and edge cases

- Reject invalid coordinates and retain the original data for diagnostics-free
  local recovery.
- Handle one-point/zero-length routes with a non-map fallback.
- Handle antimeridian crossing, narrow bounds, outliers and high latitudes by
  choosing a documented safe viewport fallback.
- Simplify only the render copy; never mutate source points.
- Use distance-based progression when timestamps are absent and label it as
  approximate; use elapsed-time progression only when timestamps are valid.

### Privacy and map-source gate

Before enabling a remote tile provider, record attribution, caching, offline,
retention, network and coordinate-transmission behavior. If those terms are
not approved, ship a local vector route canvas with no geographic basemap.
