# KUUVA — Phase 14: Stories, profile and accounts (conditional)

**Status:** Local-first Stories and profile scope implemented. Account, cloud
sync and monetization remain intentionally unapproved and unimplemented.

## Trigger

Start only if the product owner approves at least one of:

- Cross-device project backup.
- A durable My Stories library beyond local export records.
- User profile and preferences that need identity.
- Premium templates or paid export capabilities.

## Scope if approved

- A local Stories library first: saved projects, drafts, favorites and safe
  deletion/recovery.
- Profile/settings information architecture matching the storyboard.
- Explicit account opt-in, never mandatory for the core workflow.
- Minimum cloud scope limited to preferences and project configuration unless
  a separate health-data review approves more.
- Secure auth/token storage, sign-out, account deletion and backup deletion.
- Entitlement and purchase flows only after monetization approval.

## Acceptance criteria

- [ ] Product need and data scope are documented.
- [ ] Local-first use remains available without an account.
- [ ] Account and cloud deletion are tested if shipped.
- [ ] Existing projects remain understandable after sign-out or entitlement
      changes.
- [ ] Privacy and store disclosures match shipped behavior.

## Implemented local-first slice

- Durable local story records for drafts and completed exports.
- Stories filters for All, Favorites, Drafts and Recently Deleted.
- Story search, favorite toggling, trash recovery and safe deletion prompts.
- Profile statistics derived from local workouts and story records.
- Local-first workspace and export-setting explanations in Profile & Settings.

The Stories library stores project/workout identifiers and export URIs only; it
does not copy route coordinates into story metadata.

## Storyboard-derived screen specification

References: `KUUVA My Stories Library.png`, `KUUVA Profile & Settings
Dashboard.png`, `KUUVA Fitness Sign-Up Screen.png` and the flow poster.

### My Stories library

If approved, implement a durable local library before cloud sync:

- Tabs/filters: All Stories, Favorites, Drafts and Recently Deleted.
- Grid/list toggle with story thumbnail, workout title, date, duration,
  favorite state and overflow actions.
- Draft state for an unfinished editor project; completed state only after a
  validated export exists.
- Recently Deleted with recover and permanent-delete confirmation.
- Search, sort newest/oldest and empty states for each filter.
- Thumbnail generation must avoid retaining raw route coordinates in metadata.

### Profile and settings

- Profile header, display name/avatar and editable preferences only after an
  identity decision.
- Aggregate counters (stories, workouts, active weeks, calories) must be
  clearly defined and derived from available local records.
- Settings sections: My Stats, Templates, Export Settings, Sync &
  Integrations, App Settings and Help & Support.
- Source controls must distinguish connection, disconnect and local-data
  deletion, with consequences explained before confirmation.
- Storage controls should show temporary export cleanup and local-data size
  without exposing health records.

### Sign-up and premium screens

- The storyboard's Apple/Google/email buttons require secure auth, account
  deletion, session expiry, privacy disclosures and support ownership.
- The KUUVA Pro banner requires a monetization decision, entitlement model,
  purchase/restore/refund behavior and store review.
- Until those gates are approved, do not add disabled sign-in or upgrade
  buttons that imply unavailable functionality.

### Cross-device and lifecycle states

- Signed-out local data policy must be explicit.
- Account deletion must define cloud and local consequences separately.
- Offline use must preserve local stories and static/video projects where
  supported.
- Entitlement loss must not make an existing project unreadable; it may only
  restrict re-export according to the approved policy.
