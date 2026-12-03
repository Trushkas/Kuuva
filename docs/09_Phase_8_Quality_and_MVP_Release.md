# KUUVA --- Phase 8: Quality and MVP Release

**Document type:** Phase implementation plan\
**Product:** KUUVA\
**Phase:** 8 of 10\
**Focus:** Quality, privacy, performance, testing and release readiness\
**Status:** Implementation specification\
**Platforms:** iOS and Android

------------------------------------------------------------------------

## 1. Phase objective

Phase 8 prepares KUUVA for a reliable first public MVP release.

By the end of this phase, the shared application and the HealthKit /
Health Connect integrations must work as one dependable product on real
iOS and Android devices. The core journey must be complete:

1.  Open KUUVA and understand its purpose.
2.  Connect or manage the supported health-data source.
3.  Import and browse completed workouts.
4.  Open a workout and inspect the metrics that are actually available.
5.  Choose a compatible static template.
6.  Customize the design.
7.  Preview and export a high-quality static image.
8.  Save the image or share it through the native share sheet.
9.  Understand connection, permission, privacy and data-management
    controls.

This phase is not about adding more features. It is about proving that
the existing MVP scope is safe, understandable, robust and releasable.

**Primary outcome:** KUUVA meets the agreed MVP quality bar on both
platforms, with documented test evidence and release candidates that can
be submitted for review.

------------------------------------------------------------------------

## 2. Prerequisites

Complete the following before starting Phase 8:

-   Phase 0: Project decisions and setup.
-   Phase 1: Shared foundation.
-   Phase 2: Shared workout experience.
-   Phase 3: Shared creation foundation.
-   Phase 4: Shared static export.
-   Phase 5: iOS HealthKit integration.
-   Phase 6: Android Health Connect integration.
-   Phase 7: Cross-platform integration.

The following must already exist:

-   Shared React Native application and navigation.
-   Shared design system and reusable components.
-   Normalized workout domain model and local persistence.
-   Workout list and workout detail screens.
-   Template catalogue, editor state and static preview.
-   Static image renderer and export/share workflow.
-   Native HealthKit and Health Connect adapters behind shared
    interfaces.
-   Cross-platform import and synchronization orchestration.
-   Duplicate handling and source attribution.
-   Unit, component and integration test foundations.
-   Development builds for both platforms.

Do not begin release hardening while the core real-data workflow is
still incomplete.

------------------------------------------------------------------------

## 3. Scope

### 3.1 Included

1.  End-to-end product quality review.
2.  Functional regression testing across the complete MVP journey.
3.  iOS and Android real-device validation.
4.  Accessibility review and remediation.
5.  Privacy and permission-flow review.
6.  Local data lifecycle and disconnect behavior verification.
7.  Performance and memory profiling.
8.  Database integrity and migration testing.
9.  Error-state and recovery testing.
10. Static image rendering and export quality validation.
11. App configuration, signing and release build preparation.
12. Store listing and review-material preparation.
13. Release checklist, known-issues register and rollback plan.

### 3.2 Explicitly out of scope

-   Animated video generation and encoding. This is Phase 9.
-   New route-map animation features.
-   Strava integration or other optional providers.
-   Mandatory account creation.
-   Cloud backup or cloud synchronization.
-   Social feed, followers, likes or comments.
-   Workout recording, live GPS tracking or coaching.
-   Large-scale template expansion unrelated to MVP quality.
-   Premium subscriptions or payment flows.
-   Backend services unless a release-blocking issue proves one is
    necessary and the architecture is formally revised.

Do not quietly expand the MVP during hardening. A release phase is not a
convenient hiding place for every new idea.

------------------------------------------------------------------------

## 4. Phase workstreams

## 4.1 Workstream A --- MVP scope and end-to-end audit

Create a release-scope checklist based on the master blueprint and the
completed phase documents.

Review each user journey from first launch to export. For every step,
record:

-   Expected behavior.
-   Actual behavior on iOS.
-   Actual behavior on Android.
-   Loading, empty, success and failure states.
-   Data and permission dependencies.
-   Known limitations.
-   Test evidence.
-   Release status.

Verify that the product remains a fitness content creator rather than
drifting into a workout tracker or health dashboard.

### Required user journeys

**First launch** - Product purpose is clear. - No mandatory account
creation is introduced. - User can proceed without connecting a
source. - The app does not imply that sample data is real user data.

**Connect a source** - Correct provider is shown for the platform. -
Permission rationale is clear and accurate. - Permissions are requested
only when needed. - Declining access does not trap the user. -
Connection status is not inferred from the presence of workouts alone.

**Browse workouts** - Real imported workouts appear in the library. -
Dates, times, durations and units are correct. - Duplicate handling is
consistent. - Empty and partial-data states are understandable. -
Workout source attribution is retained.

**Create and export** - Compatible templates are shown for the selected
workout. - Missing metrics are handled gracefully. - Preview and
exported image match. - Output dimensions and quality are correct. -
Save and share failures are recoverable. - The user does not lose editor
changes after an export error.

**Manage data** - User can view and manage source connections. -
Revocation and disconnection are handled. - Local-data consequences are
explained before destructive actions. - Deletion behavior matches the
documented policy.

Deliverable: `docs/release/mvp-scope-audit.md`.

------------------------------------------------------------------------

## 4.2 Workstream B --- Functional regression testing

Run the complete functional regression suite on both platforms.

### Onboarding and navigation

-   Fresh installation.
-   First launch after permission denial.
-   First launch with no supported provider available.
-   Skip connection and explore the app.
-   Navigate between library, workout details, creation and settings.
-   Resume the app after backgrounding or force-closing.

### Health-source connection

-   Provider available.
-   Provider unavailable.
-   Permission granted.
-   Permission declined.
-   Partial access where supported.
-   Permission changed outside KUUVA.
-   User returns to KUUVA after changing permissions.
-   Reconnect after disconnection.
-   Repeated connection and refresh actions.

**Platform-specific rule:** Do not force HealthKit and Health Connect
into identical permission semantics. HealthKit does not reliably
disclose whether read access was explicitly denied. An empty HealthKit
query must not be presented as proof that access was denied. Health
Connect permission state should be checked through its supported
permission APIs.

### Workout import and synchronization

-   First import with no existing records.
-   First import with a large but bounded history.
-   Incremental refresh.
-   Repeated refresh with no changes.
-   Interrupted import.
-   Retry after provider failure.
-   Database failure during import.
-   Pagination and continuation.
-   Concurrent refresh attempts.
-   Provider-side workout updates or deletions where supported.
-   Same workout present in more than one source.
-   Similar but distinct workouts that must not be merged.

### Workout list and detail

-   Multiple activity types.
-   Missing optional metrics.
-   Zero values that are genuine measurements.
-   Different unit preferences.
-   Workouts near timezone or daylight-saving boundaries.
-   Long workout titles and unusual metadata.
-   Unsupported activity types.
-   Large workout history and list scrolling.

### Templates and editor

-   Every supported activity category.
-   Required metric present.
-   Required metric missing.
-   Optional metric present or missing.
-   Long and short values.
-   Different units.
-   Template changes after customization.
-   Editor state retained when navigating back and forth.
-   Invalid or stale template configuration.
-   Preview layout on small and large screens.

### Static export

-   Each supported aspect ratio and output preset.
-   PNG and JPEG where implemented.
-   Save permission granted and denied.
-   Share sheet opened and dismissed.
-   Insufficient storage.
-   Rendering failure.
-   Export cancellation where supported.
-   Repeated exports.
-   Temporary-file cleanup.
-   Output file dimensions, format and visual quality.

Deliverable: functional regression test report with platform, device,
app build and test result recorded for every case.

------------------------------------------------------------------------

## 4.3 Workstream C --- Accessibility

Review the app using platform accessibility tools and manual
assistive-technology testing.

### Requirements

-   Every interactive control has a meaningful accessibility label.
-   Controls expose appropriate roles and state.
-   Touch targets are comfortably usable.
-   Text remains legible at supported system font sizes.
-   Color is not the only way to communicate state.
-   Text and important controls have sufficient contrast.
-   Focus order follows the visual and task hierarchy.
-   Modal dialogs and permission explanations are accessible.
-   Loading and export progress are announced where appropriate.
-   Errors are associated with the relevant action or field.
-   Decorative graphics are hidden from assistive technology.
-   Workout metrics are announced with their labels and units.
-   Template previews have useful descriptions where the preview itself
    is not accessible.

### Manual validation

Test at minimum: - iOS VoiceOver. - Android TalkBack. - Increased text
size / display scaling. - Light and dark system appearance if supported
by the app. - Reduced-motion preferences for any existing transitions. -
Keyboard navigation where relevant to supported device usage.

Do not add a dark theme merely to satisfy this checklist. Validate the
theme KUUVA actually supports and ensure it remains readable under
system-level accessibility settings.

Deliverable: `docs/release/accessibility-audit.md` and a list of
remediated issues.

------------------------------------------------------------------------

## 4.4 Workstream D --- Privacy, permissions and data lifecycle

Workout information and route data are sensitive. Review the entire
lifecycle, not just the permission prompt.

### Permission review

-   Request only the data types required by implemented MVP features.
-   Keep permission rationale specific and understandable.
-   Do not request write permissions when KUUVA only reads workout data.
-   Do not request route access unless a released feature needs it.
-   Do not request permissions at first launch without a clear user
    action.
-   Re-check provider availability and permissions at appropriate
    lifecycle points.
-   Explain how to restore access through system settings when
    necessary.

### Local data handling

Document and test:

-   What workout fields are stored locally.
-   Whether route points are stored, and where.
-   What source identifiers and metadata are retained.
-   Whether generated images are stored in the app sandbox or media
    library.
-   How long temporary export files remain.
-   What happens to imported records when a source is disconnected.
-   What happens when the user requests local-data deletion.
-   Whether app reinstall removes local records and projects.
-   Whether backups include any app data and how platform backup
    behavior is configured.

Disconnection and deletion must be distinct actions if their effects
differ. Explain the effect before the user confirms a destructive
operation.

### Logging and diagnostics

-   Never log raw workout payloads.
-   Never log precise route coordinates.
-   Never log access tokens or secrets.
-   Avoid logging personally identifying workout titles or notes.
-   Use non-sensitive error codes and correlation identifiers.
-   Ensure crash reports and diagnostics do not include health data in
    breadcrumbs or attached state.
-   Review debug logging before creating release builds.

### Privacy documentation

Prepare a privacy data inventory covering:

  ---------------------------------------------------------------------------------------
  Data category  Purpose         Storage        Transmission       Retention / deletion
                                 location                          
  -------------- --------------- -------------- ------------------ ----------------------
  Workout        Display and     Local database No upload by       Follow documented
  records        create workout                 default            local deletion policy
                 content                                           

  Source         Sync and        Local database No upload by       Removed according to
  identifiers    deduplication                  default            source/data deletion
                                                                   policy

  Route data, if Route-based     Local storage  No upload by       Minimize retention and
  implemented    content                        default            document deletion

  Editor         Restore user    Local storage  No upload by       User-controlled
  projects       customization                  default            deletion policy

  Exported media Save/share      App storage or Shared only        User/device-managed,
                 generated       device media   through user       with temporary cleanup
                 content         library        action             

  Diagnostics    Reliability     Local or       Only if configured Minimize and document
                 analysis        approved       and                
                                 diagnostics    privacy-reviewed   
                                 system                            
  ---------------------------------------------------------------------------------------

The table must be updated to reflect the actual implementation. Do not
claim that data is never transmitted until network traffic and SDK
behavior have been checked.

Prepare or update: - Privacy policy. - In-app privacy explanation. -
Data deletion and retention description. - Store privacy disclosures. -
Health-data usage explanations required by the current platform review
process.

Have the final policy and store disclosures reviewed against current
Apple and Google requirements before submission.

Deliverables: - `docs/release/privacy-data-inventory.md` -
`docs/release/privacy-and-permissions-review.md`

------------------------------------------------------------------------

## 4.5 Workstream E --- Performance and stability

Profile real devices. Simulator performance is not sufficient evidence
for native data access or media export behavior.

### App startup and navigation

-   Measure cold start and warm start.
-   Check first meaningful screen render.
-   Check navigation responsiveness.
-   Avoid unnecessary full-screen reloads after sync.
-   Confirm large lists remain responsive.

### Database and synchronization

-   Test with small, typical and large workout histories.
-   Check query indexes and pagination.
-   Avoid blocking the UI thread during imports.
-   Ensure import work can be interrupted safely.
-   Verify repeated synchronization is idempotent.
-   Avoid unnecessary database rewrites.
-   Check memory usage during large imports.

### Rendering and export

-   Profile every supported output dimension.
-   Check peak memory during image rendering.
-   Test repeated exports in one session.
-   Confirm temporary resources are released.
-   Check image quality at native output size.
-   Confirm preview rendering does not constrain export resolution.
-   Test low-storage and background/foreground transitions.

### Stability

-   Run repeated import, navigation and export cycles.
-   Test app backgrounding during sync.
-   Test app termination during sync and recovery on next launch.
-   Test database migration from the previous development schema.
-   Investigate crashes, freezes and unhandled promise/native
    exceptions.

Record baseline measurements and observed results. Set performance
thresholds based on target devices and measured behavior rather than
inventing universal numbers at the end of the project.

Deliverable: `docs/release/performance-report.md`.

------------------------------------------------------------------------

## 4.6 Workstream F --- Database integrity and migrations

Review all persisted entities and schema migrations.

### Requirements

-   Every persisted entity has a stable identifier.
-   Provider identity is preserved.
-   Source workout identifiers are indexed appropriately.
-   Import operations are idempotent.
-   A failed import cannot leave partially committed state.
-   Sync cursors/anchors are advanced only after corresponding data is
    safely persisted.
-   Database schema changes use explicit migrations.
-   Migrations are tested from every supported previous app schema.
-   A migration failure does not silently erase user data.
-   Foreign-key and relationship integrity is checked where supported.
-   Duplicate resolution does not destroy source records.

### Recovery tests

-   Terminate app during import.
-   Simulate a database write failure.
-   Restart after a partially completed sync.
-   Run the same import page twice.
-   Run concurrent refresh requests.
-   Upgrade from the previous schema.
-   Re-run migration tests against a clean database.

Deliverable: database migration test report and a documented recovery
strategy.

------------------------------------------------------------------------

## 4.7 Workstream G --- Error handling and recovery

Verify every error state defined in the master blueprint.

  -----------------------------------------------------------------------
  Failure/state                       Expected user experience
  ----------------------------------- -----------------------------------
  Provider unavailable                Explain that the source cannot
                                      currently be accessed and provide a
                                      retry or settings path

  Permission not granted              Explain what is unavailable and how
                                      to grant access

  Permission revoked                  Refresh the visible connection
                                      state and guide the user to restore
                                      access

  No workouts found                   Show a helpful empty state without
                                      implying an import failure

  Incomplete workout metrics          Show available information and omit
                                      unavailable values

  Workout import failed               Preserve existing records and offer
                                      a safe retry

  Database read/write failure         Avoid presenting stale data as
                                      newly synced; provide a recoverable
                                      error

  Unsupported activity type           Preserve or safely skip according
                                      to documented import policy; do not
                                      crash

  Template incompatible               Explain why the template cannot be
                                      used and offer compatible templates

  Rendering failed                    Preserve editor state and allow
                                      retry

  Export permission denied            Explain the required permission and
                                      provide a settings path

  Insufficient storage                Explain the issue and allow the
                                      user to retry after freeing space
  -----------------------------------------------------------------------

### General behavior

-   Error messages should explain what happened in plain language.
-   Error messages should offer an action when a useful action exists.
-   Avoid exposing native stack traces or provider internals to users.
-   Do not silently discard imported data or editor changes.
-   Retry actions must be safe and idempotent.
-   Distinguish a genuine empty result from a failed query.
-   Avoid showing a success state before the native operation has
    completed.

Deliverable: error-state catalogue with test coverage.

------------------------------------------------------------------------

## 4.8 Workstream H --- Visual and content quality

Review the app against the KUUVA visual direction established in earlier
phases.

### App UI

-   Keep the light, minimal visual system consistent.
-   Use the established purple accent with restraint.
-   Maintain consistent spacing, typography and component behavior.
-   Avoid decorative gradients and cards that add no information.
-   Ensure empty, loading and error states use the same design language.
-   Confirm platform-native permission and share interfaces are not
    visually misrepresented.

### Workout content

-   Verify date, time, duration and unit formatting.
-   Verify metric labels and activity-specific terminology.
-   Never show a missing metric as zero.
-   Do not display a calculated metric as source-provided.
-   Make source attribution available where useful.
-   Ensure time-zone conversion does not shift a workout to the wrong
    day.

### Static templates

-   Review every MVP template at full export resolution.
-   Check long text, large numbers and unusual metric combinations.
-   Check layouts with optional metrics missing.
-   Confirm text remains inside safe margins.
-   Check contrast over every supported background.
-   Check visual consistency between preview and exported output.
-   Verify that template definitions are versioned and invalid
    configurations fail safely.

Deliverable: signed-off visual QA checklist and a set of approved export
samples generated from test fixtures.

------------------------------------------------------------------------

## 4.9 Workstream I --- Platform release preparation

Prepare independent iOS and Android release configurations while
maintaining shared product behavior.

### iOS release preparation

-   Confirm bundle identifier and app display name.
-   Confirm production signing and provisioning configuration.
-   Verify HealthKit capability and entitlements.
-   Verify usage descriptions accurately describe the data being read.
-   Confirm deployment target and supported device range.
-   Confirm production build does not include development-only
    configuration.
-   Test archive and installation of the release build.
-   Validate media-library save and share behavior on supported iOS
    versions.
-   Prepare App Store screenshots and metadata.
-   Review privacy disclosures and health-data policy requirements.

### Android release preparation

-   Confirm application ID and app display name.
-   Configure release signing securely.
-   Verify Health Connect manifest declarations and permissions.
-   Verify provider availability handling for supported Android
    versions.
-   Confirm target SDK and compatibility requirements current at release
    time.
-   Confirm production build does not include development-only
    configuration.
-   Test the signed release artifact on supported devices.
-   Validate media save and native sharing behavior.
-   Prepare Play Store screenshots and metadata.
-   Review Data safety declarations and health-data policy requirements.

### Shared release configuration

-   Separate development, staging and production configuration.
-   Keep secrets out of source control.
-   Confirm analytics or diagnostics SDKs are documented and
    privacy-reviewed.
-   Set version name and build number/code.
-   Verify app icon, splash screen and store assets.
-   Remove debug menus and test fixtures from production pathways.
-   Confirm production error handling does not expose internal details.
-   Confirm the app works with network access unavailable if no MVP
    feature requires a network connection.

Do not assume current store requirements from old project notes. Verify
the latest submission and health-data rules at release time.

Deliverables: - iOS release candidate. - Android release candidate. -
Store listing asset package. -
`docs/release/store-submission-checklist.md`.

------------------------------------------------------------------------

## 5. Test strategy and execution

Testing must cover shared code, native integrations and real-device
workflows.

### 5.1 Automated tests

**Shared unit tests** - Domain model validation. - Unit conversion and
date formatting. - Derived metric calculations. - Duplicate matching. -
Repository behavior. - Sync orchestration and idempotency. - Template
compatibility. - Template configuration validation. - Export settings
and file naming.

**Component tests** - Onboarding. - Connection states. - Workout
library. - Workout details. - Template catalogue. - Editor
customization. - Preview. - Export progress and completion. - Settings
and data-management controls. - Empty, loading and error states.

**Integration tests** - Native adapter contract conformance. -
Repository aggregation. - Database transactions. - Import retry and
recovery. - Incremental sync. - Duplicate handling. - Template rendering
from real-shaped normalized records. - Export and media-library
integration where test infrastructure permits.

### 5.2 Platform-specific tests

**iOS** - HealthKit availability. - Permission request lifecycle. -
Correct handling of HealthKit read-authorization ambiguity. - Workout
queries and optional metrics. - Route access only when implemented and
authorized. - Background/foreground transitions. - Permission changes in
Settings. - Real-device import and refresh.

**Android** - Health Connect availability and provider status. -
Permission request and introspection. - Workout queries and
pagination. - Missing record types and optional metrics. - Permission
changes outside KUUVA. - App resume and provider update behavior. -
Real-device import and refresh.

### 5.3 End-to-end device matrix

Test at least one supported physical iPhone and one supported physical
Android device. Expand the matrix to cover the actual minimum OS
versions and device configurations selected for release.

For each platform, validate:

1.  Fresh install.
2.  First launch.
3.  Source connection.
4.  Permission granted and declined paths.
5.  Real workout import.
6.  Workout list and detail.
7.  Template selection.
8.  Editor customization.
9.  Static image preview.
10. Full-resolution export.
11. Save to device.
12. Native share sheet.
13. App restart and persisted state.
14. Permission revocation and recovery.
15. Source disconnection and local-data behavior.

Record device model, OS version, app build, provider version where
relevant, test date and result.

### 5.4 Test data

Use deterministic fixtures for automated tests. Use real-device data
only for controlled validation.

Test cases should include: - Running, walking, cycling and other
supported activities. - Short and long workouts. - Missing distance,
energy or heart-rate metrics. - Different source precision. - Duplicate
candidates from multiple providers. - Similar workouts that must remain
separate. - Time-zone boundary cases. - Unusual but valid metric
values. - Long titles and metadata. - Large histories.

Never commit personal health records, route coordinates or identifying
workout data to the repository.

------------------------------------------------------------------------

## 6. Release gates

A release candidate must satisfy every applicable gate.

### Gate 1 --- Functional completeness

-   Core user journey works on both platforms.
-   No known blocker in import, workout browsing, template selection or
    static export.
-   Empty, loading, partial-data and error states are implemented.
-   No mandatory account creation or out-of-scope feature has become a
    release dependency.

### Gate 2 --- Data integrity

-   Imports are idempotent.
-   Duplicate handling preserves source attribution.
-   Sync interruption and retry do not corrupt data.
-   Missing metrics remain missing rather than being fabricated.
-   Database migrations pass.

### Gate 3 --- Privacy and permissions

-   Least-privilege permissions are used.
-   Permission explanations match actual behavior.
-   No sensitive health data or secrets appear in logs.
-   Data inventory and privacy documentation match the implementation.
-   Disconnect and deletion behavior is tested and explained.

### Gate 4 --- Quality

-   Critical and high-severity defects are resolved.
-   Accessibility review is complete.
-   Performance has been measured on real devices.
-   Static exports meet quality and dimension requirements.
-   No reproducible crash or data-loss defect remains in the core
    journey.

### Gate 5 --- Store readiness

-   Signed release builds install and run.
-   Store metadata and screenshots are ready.
-   Privacy and data-safety disclosures are reviewed.
-   Platform-specific health-data requirements are checked against
    current rules.
-   Support and privacy contact details are configured by the product
    owner.

A failed gate blocks release. Record exceptions explicitly; do not
convert an unresolved blocker into a passing checklist item by changing
its wording.

------------------------------------------------------------------------

## 7. Defect severity and release policy

Use a consistent defect classification.

  -----------------------------------------------------------------------
  Severity                Definition              Release treatment
  ----------------------- ----------------------- -----------------------
  Critical                Data loss,              Must fix; blocks
                          privacy/security        release
                          exposure, app cannot    
                          launch, or core         
                          workflow unusable       

  High                    Core workflow fails for Must fix; blocks
                          a meaningful set of     release unless formally
                          users or platform       waived with documented
                          configurations          mitigation

  Medium                  Important issue with a  Fix before release
                          viable workaround and   where practical;
                          limited impact          otherwise document and
                                                  prioritize

  Low                     Cosmetic or minor       May be scheduled after
                          usability issue without MVP if documented
                          meaningful workflow     
                          impact                  
  -----------------------------------------------------------------------

Every defect should include: - Reproduction steps. - Affected platform
and OS. - App build/version. - Expected and actual behavior. -
Severity. - Evidence without sensitive health data. - Owner and
status. - Verification result after the fix.

------------------------------------------------------------------------

## 8. Release documentation

Create or update the following:

``` text
docs/
└── release/
    ├── mvp-scope-audit.md
    ├── regression-test-report.md
    ├── accessibility-audit.md
    ├── privacy-data-inventory.md
    ├── privacy-and-permissions-review.md
    ├── performance-report.md
    ├── database-migration-report.md
    ├── error-state-catalogue.md
    ├── visual-qa-checklist.md
    ├── store-submission-checklist.md
    ├── known-issues.md
    ├── release-notes.md
    └── rollback-and-hotfix-plan.md
```

Keep evidence concise but reproducible. Link test runs, screenshots and
approved sample exports where appropriate. Do not place personal workout
records or precise route data in release documentation.

------------------------------------------------------------------------

## 9. Rollback and post-release monitoring

Before submission, define how a release-blocking issue will be handled.

### Rollback and hotfix preparation

-   Keep the previous stable release artifact and source tag.
-   Record the exact source revision and build configuration for each
    candidate.
-   Document how to stop or pause staged rollout where the store
    supports it.
-   Prepare a hotfix branch and build process.
-   Ensure database migrations are backward-compatible where practical.
-   Do not assume a mobile app can be remotely rolled back after
    installation.
-   Avoid migrations that make the previous app version unable to read
    user data unless the release strategy explicitly accounts for it.

### Post-release monitoring

Monitor only privacy-reviewed, non-sensitive signals, such as: -
Crash-free sessions. - App launch failures. - Import operation
success/failure counts. - Export success/failure counts. - Broad
performance timings. - Store review feedback and support reports.

Do not collect raw workout payloads or route coordinates for routine
monitoring.

Define an owner and response process for: - Critical crash reports. -
Import failures affecting a platform. - Export failures. -
Permission-flow regressions. - Privacy or security reports.

------------------------------------------------------------------------

## 10. Acceptance criteria

Phase 8 is complete when all of the following are true:

-   [ ] The MVP scope audit is complete and signed off.
-   [ ] The first-launch-to-export journey passes on iOS and Android.
-   [ ] HealthKit and Health Connect behavior is validated on physical
    devices.
-   [ ] Permission states and platform differences are handled
    accurately.
-   [ ] Workout import, refresh, deduplication and recovery tests pass.
-   [ ] Workout lists and details display correct values and units.
-   [ ] Missing metrics are never represented as measured zero values.
-   [ ] All MVP templates pass visual QA at export resolution.
-   [ ] Preview and exported image are consistent.
-   [ ] Save and share workflows pass on both platforms.
-   [ ] Accessibility audit is complete and high-impact issues are
    fixed.
-   [ ] Privacy data inventory matches actual implementation.
-   [ ] No sensitive health data or secrets are exposed in logs.
-   [ ] Database migrations and interruption recovery pass.
-   [ ] Performance has been measured on physical devices.
-   [ ] Critical and high-severity release blockers are resolved.
-   [ ] Signed iOS and Android release candidates are available.
-   [ ] Store assets, metadata and privacy disclosures are prepared.
-   [ ] Known issues and post-release response procedures are
    documented.
-   [ ] Both platform builds pass the final release checklist.

------------------------------------------------------------------------

## 11. Completion checklist and handoff

At the end of Phase 8, hand off:

1.  Approved MVP scope and completed audit.
2.  Regression test report for iOS and Android.
3.  Physical-device validation evidence.
4.  Accessibility audit.
5.  Privacy and permission review.
6.  Performance report.
7.  Database migration and recovery report.
8.  Visual QA sign-off and approved export samples.
9.  Signed release candidates.
10. Store submission package.
11. Known-issues register.
12. Rollback and hotfix plan.
13. Release notes.

The Phase 8 completion review must explicitly state whether KUUVA is
ready for store submission. If it is not ready, list the blocking issues
and the evidence needed to close them.

------------------------------------------------------------------------

## 12. Handoff to Phase 9

Phase 9 introduces animated video templates, rendering and encoding.

The static workflow completed in Phases 3, 4 and 8 becomes the
foundation for video. Phase 9 should reuse the template definitions,
normalized workout model, editor configuration and visual design
principles wherever possible.

Before Phase 9 begins, confirm: - Static template definitions are stable
and versioned. - Shared workout data is reliable on both platforms. -
Static export quality is approved. - Real-device performance baselines
exist. - Rendering and export errors are handled consistently. - The app
has a stable release-quality baseline to compare against.

Phase 9 must not destabilize the static image workflow. Keep static
export regression tests in the release suite as video capabilities are
introduced.

------------------------------------------------------------------------

## 13. Final phase boundary

Phase 8 is a quality and release-readiness phase, not a feature
expansion phase.

**Included:** hardening, privacy, accessibility, performance, testing,
real-device validation and store preparation.

**Not included:** animated video, Strava, cloud accounts, subscriptions,
social features or live workout tracking.

**Definition of done:** KUUVA's complete static-image MVP works
reliably, securely and consistently on supported iOS and Android
devices, and has the evidence and documentation required for a
responsible store submission.

------------------------------------------------------------------------

**End of KUUVA Phase 8 implementation plan**
