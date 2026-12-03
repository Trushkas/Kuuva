# KUUVA --- Phase 10: Optional Integrations and Growth

**Document type:** Phase implementation plan\
**Product:** KUUVA\
**Phase:** 10 of 10\
**Focus:** Optional providers, expanded templates, export options and
validated growth capabilities\
**Status:** Implementation specification\
**Platforms:** iOS and Android

------------------------------------------------------------------------

## 1. Phase objective

Phase 10 is the final phase in the current KUUVA development roadmap. It
expands the product beyond the core static-image and animated-video
experience without weakening the local-first architecture or the
reliability established in earlier phases.

The master blueprint identifies the following potential areas:

-   Strava integration, subject to API eligibility, approval and current
    terms.
-   More activity types and template packs.
-   Additional output formats and export presets.
-   Premium templates or paid features.
-   Cloud backup or account-based synchronization, if validated by
    product needs.
-   Further product analytics and growth features with privacy review.

These are optional capabilities, not a list of features that must all
ship together. Each should be evaluated against user value, engineering
cost, privacy obligations, platform policy and ongoing maintenance.

**Primary outcome:** KUUVA has a documented and selectively implemented
growth roadmap, with optional integrations and product capabilities
added only when their requirements and benefits are validated.

**Important:** Phase 10 does not change KUUVA's core identity. KUUVA
remains a fitness content creator that turns completed workouts into
polished graphics and animated videos. It does not become a workout
tracker, coaching platform or social network.

------------------------------------------------------------------------

## 2. Prerequisites

Complete the following before starting Phase 10:

-   Phase 0: Project decisions and setup.
-   Phase 1: Shared foundation.
-   Phase 2: Shared workout experience.
-   Phase 3: Shared creation foundation.
-   Phase 4: Shared static export.
-   Phase 5: iOS native integration.
-   Phase 6: Android native integration.
-   Phase 7: Cross-platform integration.
-   Phase 8: Quality and MVP release.
-   Phase 9: Animated video.

The following should be stable:

-   Shared normalized workout model.
-   Provider adapter and repository contracts.
-   Local-first persistence and synchronization.
-   Conservative duplicate handling and source attribution.
-   Versioned static and animated template definitions.
-   Reliable static image and animated video export.
-   Real-device test coverage on both platforms.
-   Privacy, permission, deletion and retention documentation.
-   Release and hotfix process.

Do not use Phase 10 to compensate for unfinished core workflows.
Optional growth features should build on a dependable product.

------------------------------------------------------------------------

## 3. Scope and prioritization

### 3.1 Included capability areas

1.  Optional Strava provider evaluation and integration, if approved and
    eligible.
2.  Additional activity types and metric support.
3.  New static and animated template packs.
4.  Additional image and video output presets.
5.  Optional premium template or paid-feature architecture.
6.  Account and cloud backup evaluation, with implementation only if
    justified.
7.  Privacy-reviewed product analytics and growth experiments.
8.  Documentation, testing and release preparation for any selected
    capabilities.

### 3.2 Explicitly not assumed

The following are not automatically approved by this phase:

-   Strava API access.
-   Cloud storage of health or route data.
-   Mandatory user accounts.
-   Subscription billing.
-   Social feeds, followers, likes or comments.
-   User-generated template marketplace.
-   Cloud video rendering.
-   AI-generated video features.
-   Live workout tracking or coaching.

Every optional capability requires a separate scope decision and
acceptance criteria before implementation.

### 3.3 Recommended prioritization

Use this order as a planning recommendation, not a fixed commitment:

1.  Evaluate Strava eligibility and integration feasibility.
2.  Expand activity and metric coverage based on actual user demand.
3.  Add high-quality template packs.
4.  Add export presets requested by users and supported by the media
    pipeline.
5.  Evaluate premium templates or paid features.
6.  Evaluate account/cloud features only if there is a clear user need.
7.  Add privacy-reviewed analytics and growth experiments where they
    answer specific product questions.

A feature should not be prioritized merely because a competitor has it.

------------------------------------------------------------------------

## 4. Workstream A --- Strava integration evaluation

Strava is an optional secondary source. The master blueprint explicitly
makes it subject to API eligibility, approval and current terms. Do not
begin implementation on the assumption that access will be granted.

### 4.1 Pre-implementation review

Before writing integration code, complete a formal feasibility review
of:

-   Current Strava API terms and developer policies.
-   Application registration and approval requirements.
-   Whether KUUVA's workout-import and content-generation use case is
    eligible.
-   Required branding and attribution.
-   Data display and storage restrictions.
-   Rate limits and request quotas.
-   User consent and authorization requirements.
-   Token expiration and refresh behavior.
-   Revocation and disconnect behavior.
-   Deletion obligations.
-   Restrictions on derived content, media, caching or redistribution.
-   App Store and Google Play requirements that apply to the proposed
    use.

Use current official documentation and, where required, written
confirmation from Strava. Record the date and source of the policy
review because terms can change.

### 4.2 Go / no-go decision

Create a decision record with one of these outcomes:

**Go** - The use case is eligible. - Required access and approvals have
been obtained. - Data use and storage are permitted. - Attribution and
branding can be implemented. - Rate limits support the intended product
behavior. - Privacy and deletion requirements can be met.

**Conditional go** - The use case appears eligible, but written
approval, clarification or a policy condition remains outstanding. -
Implementation is limited to a technical prototype using permitted test
data. - No public release or production data access occurs until
conditions are met.

**No-go** - Access is unavailable, approval is denied, terms prohibit
the use case, or requirements are not commercially or technically
viable. - Do not ship a workaround that violates provider rules. - Keep
HealthKit and Health Connect as the supported providers.

Deliverable: `docs/decisions/strava-feasibility.md`.

### 4.3 Integration architecture if approved

If the decision is Go, add Strava as another provider adapter. Do not
let Strava-specific concepts leak into shared UI or domain logic.

Expected flow:

``` text
Shared KUUVA UI
      |
      v
Shared connection and sync use cases
      |
      v
Provider-independent workout repository
      |
      +----------------+------------------+
      |                |                  |
      v                v                  v
HealthKit adapter  Health Connect      Strava adapter
      |             adapter                |
      v                v                  v
Apple HealthKit    Health Connect      Strava API
```

The shared application should consume the same normalized workout
contract regardless of provider.

### 4.4 OAuth and token security

If Strava is approved:

-   Use the supported OAuth authorization flow.
-   Validate redirect URI and state handling.
-   Use PKCE if required or supported by the selected flow and current
    provider guidance.
-   Request only the scopes required by KUUVA.
-   Store access and refresh tokens in secure platform storage.
-   Never store tokens in ordinary workout tables or logs.
-   Handle token expiry and refresh safely.
-   Handle authorization denial and user cancellation.
-   Handle token revocation and disconnect.
-   Do not expose tokens to JavaScript logs, crash reports or analytics.
-   Keep development and production credentials separate.
-   Do not embed client secrets in the mobile application if the
    provider's security model requires a confidential backend client.

If a secure confidential OAuth exchange requires a backend, treat that
backend as a separately justified service with minimal responsibilities.
Do not introduce a general backend merely to make the integration
convenient.

### 4.5 Data mapping

Map permitted Strava activity data into the existing normalized
`Workout` model.

-   Preserve provider source identity.
-   Preserve source attribution.
-   Normalize units and timestamps.
-   Keep missing metrics null.
-   Distinguish provider values from KUUVA-derived values.
-   Handle activity types that do not map cleanly.
-   Respect provider restrictions on route, streams, media and derived
    data.
-   Avoid storing fields that KUUVA does not need.

Do not assume every field available in another provider is available or
permitted through Strava.

### 4.6 Synchronization and duplicate handling

Reuse Phase 7 synchronization and duplicate rules:

-   Stable identity is scoped to the provider.
-   Repeated imports are idempotent.
-   Incremental sync uses the provider-supported mechanism.
-   Rate limits are respected.
-   Retry behavior uses backoff where appropriate.
-   Uncertain cross-source matches are not destructively merged.
-   Source records remain traceable.
-   Disconnect and deletion follow provider requirements.

Do not make Strava the preferred source for all workouts by default.
Source preference must be explicit and based on user choice or
documented product rules.

### 4.7 Strava acceptance criteria

If implemented, all of the following must be satisfied:

-   [ ] Eligibility and current API terms are reviewed and documented.
-   [ ] Required approval or access is obtained.
-   [ ] Branding and attribution requirements are implemented.
-   [ ] OAuth flow is secure and tested.
-   [ ] Tokens are stored securely.
-   [ ] Required scopes are minimized.
-   [ ] Rate limits and retry behavior are implemented.
-   [ ] Workout mapping uses the shared domain model.
-   [ ] Duplicate handling preserves provenance.
-   [ ] Revocation and disconnect behavior work.
-   [ ] Deletion obligations are implemented.
-   [ ] Privacy policy and store disclosures are updated.
-   [ ] Real-device and provider-contract tests pass.

If the integration is not approved, the Phase 10 completion report must
record the no-go or conditional-go outcome. This does not block
completion of the other optional workstreams.

------------------------------------------------------------------------

## 5. Workstream B --- More activity types and richer workout metrics

Expand activity coverage based on the data that supported providers
actually return and the content users want to create.

### 5.1 Activity support audit

Create a matrix containing:

-   Normalized activity type.
-   HealthKit representation.
-   Health Connect representation.
-   Strava representation, if approved.
-   Required metrics.
-   Optional metrics.
-   Route availability expectations.
-   Compatible static templates.
-   Compatible animated templates.
-   Known provider limitations.

Potential activity categories may include running, walking, cycling,
hiking, swimming, strength training, yoga, rowing and other categories
where the source data and KUUVA visual experience justify support.

Do not promise support merely because a provider exposes an activity
type. Validate the available fields and whether a useful creation
experience can be built.

### 5.2 Domain model changes

When adding activity types or metrics:

-   Update the normalized domain model only when the new information is
    useful across features.
-   Keep provider-specific fields inside source metadata or
    adapter-specific models where appropriate.
-   Use explicit schema migrations.
-   Preserve backward compatibility for existing projects and exports.
-   Keep units consistent.
-   Keep missing values nullable.
-   Document source semantics for each new metric.
-   Avoid turning the Workout model into an unstructured collection of
    provider fields.

### 5.3 Metric and template behavior

For each new metric: - Define its unit and formatting. - Define whether
it is source-provided or derived. - Define the conditions under which it
is valid. - Define how templates behave when it is missing. - Add tests
for unusual and boundary values. - Confirm that metric labels are
understandable to users.

Examples of possible richer metrics, subject to provider availability,
include cadence, split/lap summaries, elevation, swimming lengths,
stroke information and power. These are candidates for evaluation, not
guaranteed source fields.

### 5.4 Acceptance criteria

-   [ ] Activity support matrix is documented.
-   [ ] New activity types have normalized mappings.
-   [ ] Provider-specific limitations are recorded.
-   [ ] Unit and derived-metric rules are tested.
-   [ ] Existing workout records remain readable after migrations.
-   [ ] Templates adapt correctly to missing metrics.
-   [ ] iOS and Android behavior remains consistent where source data
    permits.

------------------------------------------------------------------------

## 6. Workstream C --- Template packs and content expansion

Templates are a core differentiator for KUUVA. Expand the catalogue
without sacrificing quality or turning it into a large collection of
near-identical designs.

### 6.1 Template pack strategy

Organize templates into curated packs with a clear visual purpose.

Possible pack themes: - Cinematic. - Minimal. - Stats Focus. - Map
Story. - Race Day. - Training Log. - Cycling. - Outdoor Adventure. -
Strength and Gym. - Seasonal or event-based designs.

These are proposed categories. Final packs should be based on user
demand, available workout data and design capacity.

### 6.2 Template definition requirements

Every template must use the existing versioned template system.

Each definition should include: - Stable template ID and version. -
Pack/category. - Supported activity types. - Required and optional
metrics. - Route requirement. - Static, animated or both output
support. - Supported aspect ratios. - Background and asset references. -
Typography and layout rules. - Customization capabilities. -
Accessibility/preview description where useful. - Compatibility and
fallback behavior.

Do not implement each template as an unrelated screen.

### 6.3 Design quality review

Every new template must be reviewed at actual export resolution.

Check: - Typography and hierarchy. - Contrast. - Safe margins. - Long
and short metric values. - Missing optional metrics. - Different unit
preferences. - Route and non-route workouts. - Preview/export
consistency. - Static and animated visual consistency where both are
supported.

Maintain KUUVA's minimal application interface. Rich templates should
not force the rest of the app to become visually crowded.

### 6.4 Template catalogue experience

The catalogue may support: - Pack/category browsing. - Search where the
catalogue size justifies it. - Favorites. - Recently used templates. -
Preview samples. - Clear activity and metric compatibility. - Clear
indication of free or paid status if monetization is implemented.

Avoid creating a template marketplace or user-uploaded template system
unless separately validated.

### 6.5 Template pack release process

1.  Define pack audience and visual concept.
2.  Confirm supported activity data.
3.  Create template definitions.
4.  Implement static/animated rendering.
5.  Add fixture coverage.
6.  Run visual QA at export resolution.
7.  Test on both platforms.
8.  Document template version and compatibility.
9.  Release through the app update or an approved catalogue delivery
    mechanism.

### 6.6 Acceptance criteria

-   [ ] New packs have clear design themes.
-   [ ] Templates use the shared versioned definition system.
-   [ ] Compatibility is based on actual workout fields.
-   [ ] Missing metrics are handled honestly.
-   [ ] Static and animated outputs pass visual QA.
-   [ ] Catalogue browsing remains fast and understandable.
-   [ ] Existing saved projects remain compatible or have a documented
    migration.

------------------------------------------------------------------------

## 7. Workstream D --- Additional output formats and export presets

Expand export choices only where the renderer and encoder can produce
reliable results.

### 7.1 Output formats

Evaluate additional formats based on actual use cases: - Static image:
PNG and JPEG as already supported. - Animated video: MP4 as already
supported. - GIF or other animation formats only if there is a clear
user need and quality/performance trade-offs are acceptable.

Do not add a format merely to increase the number of options in the
export screen.

### 7.2 Preset expansion

Potential presets may include: - Story / vertical. - Portrait feed. -
Square. - Landscape. - Higher-resolution output where supported.

Each preset must define: - Width and height. - Aspect ratio. -
Image/video format. - Frame rate for video. - Quality or bitrate
policy. - Expected compatibility. - Maximum supported duration or
file-size guidance where relevant.

### 7.3 Platform and destination considerations

-   Avoid promising exact compatibility with every social platform.
-   Test output in common target apps and device galleries.
-   Preserve correct orientation and metadata.
-   Avoid unnecessary metadata that may reveal precise location.
-   Keep attribution and licensing requirements for visual assets.
-   Handle storage and export cancellation.
-   Keep static and video export settings separate where their
    capabilities differ.

### 7.4 Acceptance criteria

-   [ ] Every preset has a documented specification.
-   [ ] Output is validated on physical iOS and Android devices.
-   [ ] Preview and export match.
-   [ ] Output files play or display in supported target apps.
-   [ ] File-size and storage behavior are understood.
-   [ ] Export errors do not destroy creation projects.

------------------------------------------------------------------------

## 8. Workstream E --- Premium templates and paid features

The master blueprint identifies premium templates or paid features as a
future possibility. This workstream is an evaluation and implementation
path, not a requirement to monetize the first release.

### 8.1 Product decision before implementation

Define: - Which user problem paid features solve. - Which features
remain free. - Which features may be paid. - Whether payment is
one-time, subscription-based or another permitted model. - Whether
purchases unlock templates, packs, export capabilities or other clearly
defined benefits. - How existing projects behave if entitlement
changes. - Whether purchases need restoration across devices. - Customer
support and refund expectations.

Avoid placing core data access or basic workout export behind a paywall
without a deliberate product decision and review of platform policies.

### 8.2 Entitlement architecture

If paid features are approved:

-   Keep entitlement checks separate from template rendering.
-   Define a provider-independent entitlement model.
-   Do not trust a client-only boolean as proof of purchase.
-   Use the platform's supported in-app purchase system.
-   Validate transactions and entitlement state using the appropriate
    supported mechanism.
-   Support purchase restoration.
-   Handle pending, cancelled, refunded and expired transactions.
-   Keep purchase state resilient to offline use according to platform
    rules.
-   Do not store payment card data.
-   Avoid a custom payment backend unless a validated requirement
    exists.

Potential shared model:

``` ts
type Entitlement =
  | { feature: "template_pack"; packId: string; enabled: boolean }
  | { feature: "export_preset"; presetId: string; enabled: boolean };

type EntitlementState = {
  status: "unknown" | "loading" | "active" | "inactive" | "error";
  entitlements: Entitlement[];
  updatedAt?: string;
};
```

This is an illustrative model. Align it with the selected purchase
provider and current store requirements.

### 8.3 User experience

-   Clearly label paid content before the user invests time customizing
    it.
-   Explain what is included.
-   Do not unexpectedly block an existing project.
-   Handle entitlement refresh and purchase restoration.
-   Provide clear purchase and subscription management links where
    required.
-   Avoid dark patterns, misleading countdowns or artificial urgency.

### 8.4 Acceptance criteria

-   [ ] Monetization decision is documented.
-   [ ] Free and paid feature boundaries are clear.
-   [ ] Purchase flow follows current store requirements.
-   [ ] Entitlements are validated and recoverable.
-   [ ] Restore purchases works.
-   [ ] Refund/expiry/revocation behavior is handled.
-   [ ] Existing projects remain understandable when entitlement
    changes.
-   [ ] Pricing and terms are transparent.

If monetization is not justified, document the decision to keep KUUVA
free at this stage. That is a valid Phase 10 outcome.

------------------------------------------------------------------------

## 9. Workstream F --- Accounts, cloud backup and synchronization evaluation

The master blueprint says a backend is not required for the core MVP and
that cloud backup or account-based synchronization should be added only
if validated by product needs.

### 9.1 Validate the user need

Before implementation, answer: - Do users need to move creation projects
between devices? - Do users need backup after losing or replacing a
device? - Is export history important across devices? - Do users expect
templates and preferences to synchronize? - Is the value sufficient to
justify accounts and data processing? - Can the feature work without
uploading full workout history or route data?

If the answers do not establish a clear need, keep KUUVA local-first and
do not add accounts.

### 9.2 Data scope

If cloud functionality is approved, define exactly what may sync.

Prefer the smallest useful scope, such as: - User preferences. -
Template favorites. - Creation-project configuration. - Entitlement
state where required. - Optional export metadata.

Workout records, route coordinates and generated media should not be
uploaded by default. If a proposed feature requires them, it needs a
separate privacy and security review.

### 9.3 Account architecture

If accounts are justified: - Define supported sign-in methods. - Define
account creation and deletion. - Use secure authentication flows. - Keep
tokens in secure storage. - Avoid storing credentials directly. - Define
session expiry and revocation. - Support account recovery. - Define what
happens when a user signs out. - Define local data retention after
sign-out. - Define account deletion and backup deletion behavior.

Do not introduce mandatory account creation merely to support optional
cloud features.

### 9.4 Cloud sync architecture

If implemented: - Define an explicit syncable data model. - Use stable
IDs and schema versions. - Handle offline edits. - Define conflict
resolution. - Make retries idempotent. - Avoid silently overwriting
newer local projects. - Use encryption in transit and appropriate
protection at rest. - Apply access control per user. - Keep audit and
operational logs free of sensitive workout content. - Define backup
retention and deletion behavior. - Test account deletion and data export
where required.

### 9.5 Backend decision

The master blueprint lists NestJS, PostgreSQL and Prisma as a possible
future stack, not an MVP dependency.

If a backend is justified: - Re-evaluate the stack against current
project needs. - Keep API responsibilities narrow. - Do not build a
backend simply because accounts are being considered. - Document
hosting, cost, monitoring, security and maintenance ownership. - Use
migrations and versioned API contracts. - Keep mobile clients compatible
with supported server versions.

### 9.6 Acceptance criteria

-   [ ] User need is documented and validated.
-   [ ] Data scope is minimized.
-   [ ] Local-first behavior remains available.
-   [ ] Conflict and offline behavior are tested.
-   [ ] Authentication and token storage are secure.
-   [ ] Account deletion and retention are documented and tested.
-   [ ] Privacy policy and store disclosures are updated.
-   [ ] Cloud sync is optional unless a separate product decision
    explicitly changes this.

If no validated need exists, the accepted outcome is to defer accounts
and cloud backup.

------------------------------------------------------------------------

## 10. Workstream G --- Product analytics and growth

Analytics may help KUUVA understand whether users can complete the
creation journey and which templates are useful. It must not become a
reason to collect detailed health data.

### 10.1 Define product questions first

Examples of useful questions: - Do users complete onboarding? - Do users
connect a source? - Can users import workouts successfully? - Which
template categories are selected? - Do users complete image or video
exports? - Where do users abandon the creation flow? - Which export
errors occur most often? - Do users return to create another story?

Each event must answer a specific product question.

### 10.2 Data minimization

Do not send: - Raw workout records. - Workout titles or notes. - Precise
route coordinates. - Health metrics such as heart rate or energy
values. - OAuth tokens. - Generated media contents. - Personal
identifiers that are not required for the analytics purpose.

Prefer coarse events and aggregated properties, such as: -
`workout_import_completed` with a count band, not the workout payload. -
`template_selected` with a template identifier. - `export_completed`
with media type and preset identifier. - `export_failed` with a
non-sensitive error category. - `connection_flow_completed` with
provider category and result.

Review whether even coarse event properties could identify a user when
combined with other data.

### 10.3 Consent and platform requirements

-   Review applicable privacy laws and platform policies.
-   Provide clear disclosures.
-   Obtain consent where required.
-   Respect tracking preferences and platform controls.
-   Provide an appropriate analytics opt-out where applicable.
-   Document the analytics provider and data processing.
-   Avoid collecting advertising identifiers unless there is a
    separately approved and lawful need.

### 10.4 Growth experiments

Potential experiments: - Improve first-run explanation. - Reduce steps
between workout selection and template choice. - Improve template
preview examples. - Improve empty-state guidance. - Test curated
template pack ordering. - Improve export completion feedback.

Experiments should not manipulate users into granting health permissions
or purchasing features.

### 10.5 Acceptance criteria

-   [ ] Every analytics event has a documented purpose.
-   [ ] Event schemas exclude raw health and route data.
-   [ ] Consent and opt-out behavior are implemented as required.
-   [ ] Analytics SDK behavior is reviewed.
-   [ ] Retention and access are documented.
-   [ ] Growth experiments have measurable hypotheses.
-   [ ] Analytics failures do not block core app functionality.

------------------------------------------------------------------------

## 11. Workstream H --- Release and operational readiness for optional capabilities

Every selected Phase 10 feature must pass its own release gate.

### 11.1 Regression protection

Run the existing test suites for: - HealthKit. - Health Connect. -
Workout import and synchronization. - Cross-source duplicate handling. -
Workout list and details. - Static template rendering. - Static image
export. - Animated template rendering. - Video encoding. - Save and
share. - Privacy and deletion behavior.

An optional provider or monetization change must not break the existing
creation workflow.

### 11.2 Documentation updates

Update the relevant documentation: - Provider support matrix. - Data
model and migration notes. - Template catalogue and versioning. - Export
format specifications. - Privacy data inventory. - Permission
rationale. - Account and cloud data lifecycle, if implemented. -
Monetization and entitlement behavior, if implemented. - Analytics event
catalogue, if implemented. - Store submission checklist. - Known issues
and support guidance.

### 11.3 Operational ownership

For every shipped optional capability, define: - Technical owner. -
External provider dependencies. - Policy review date. - Credential and
secret rotation owner. - Monitoring and incident process. - User support
path. - Decommission or fallback plan if provider access changes.

Do not ship an integration that nobody is responsible for maintaining.

------------------------------------------------------------------------

## 12. Implementation sequence

Use decision gates so optional work does not become uncontrolled scope.

### Step 1 --- Create a Phase 10 opportunity register

List each proposed capability with: - User problem. - Expected
benefit. - Evidence or user feedback. - Engineering effort. - External
dependencies. - Privacy and policy impact. - Ongoing maintenance cost. -
Priority. - Decision: proceed, defer or reject.

### Step 2 --- Evaluate Strava

-   Review current official API terms.
-   Confirm eligibility and approval requirements.
-   Record a Go / conditional-go / no-go decision.
-   Implement only after the required access and approval are secured.

### Step 3 --- Expand activity and metric support

-   Review actual provider coverage.
-   Select high-value activity types.
-   Update normalized mappings and tests.
-   Add compatible template support.
-   Validate real records on both platforms.

### Step 4 --- Build curated template packs

-   Define pack concepts.
-   Design and implement versioned templates.
-   Add static and animated variants where justified.
-   Complete visual QA and compatibility tests.

### Step 5 --- Evaluate export expansion

-   Gather requested formats and presets.
-   Confirm technical feasibility.
-   Implement only validated formats.
-   Test output on real devices and target apps.

### Step 6 --- Decide monetization

-   Validate user value and business need.
-   Define free/paid boundaries.
-   Review platform purchase rules.
-   Implement entitlements and purchase flows only after approval.

### Step 7 --- Decide accounts and cloud

-   Validate cross-device and backup needs.
-   Define minimum data scope.
-   Complete privacy/security review.
-   Implement only if justified.

### Step 8 --- Add privacy-reviewed analytics

-   Define product questions.
-   Create event schemas.
-   Review SDK behavior and consent.
-   Verify no sensitive health or route data is transmitted.

### Step 9 --- Release and verify

-   Run regression tests.
-   Validate both platforms.
-   Update documentation and store disclosures.
-   Roll out optional capabilities with appropriate feature flags.
-   Monitor non-sensitive reliability signals.

------------------------------------------------------------------------

## 13. Testing strategy

### 13.1 Shared tests

-   New activity type normalization.
-   New metric validation and unit conversion.
-   Template compatibility.
-   Template version migration.
-   Export preset validation.
-   Entitlement state and feature access, if implemented.
-   Cloud conflict resolution, if implemented.
-   Analytics event schema validation.

### 13.2 Provider tests

**Strava, only if approved** - OAuth authorization and cancellation. -
State/redirect validation. - Token refresh and expiry. - Scope
minimization. - Rate-limit handling. - Pagination and incremental
sync. - Revocation and disconnect. - Deletion behavior. - Attribution
and data-use restrictions.

**Existing providers** - HealthKit regression tests. - Health Connect
regression tests. - Shared repository contract tests. - Duplicate and
source-provenance regression tests.

### 13.3 Device tests

-   iOS and Android release builds.
-   Existing static export workflow.
-   Existing animated video workflow.
-   New templates and activity types.
-   Additional export presets.
-   Purchase and restore flow, if implemented.
-   Sign-in/sign-out and account deletion, if implemented.
-   Offline and conflict behavior, if cloud sync is implemented.
-   Consent and analytics opt-out, if analytics is implemented.

### 13.4 Privacy tests

-   No raw workout data in analytics events.
-   No route coordinates in analytics events or logs.
-   No secrets in logs or crash reports.
-   Token revocation and deletion behavior.
-   Local-data behavior after disconnect.
-   Account/cloud deletion where applicable.
-   Export metadata inspection.

------------------------------------------------------------------------

## 14. Acceptance criteria

Phase 10 is complete when the following are satisfied:

### Product and architecture

-   [ ] Every optional capability has a documented decision.
-   [ ] KUUVA remains focused on creating fitness content from completed
    workouts.
-   [ ] Local-first behavior remains the default.
-   [ ] Existing shared contracts remain stable or are updated through
    documented migrations.

### Integrations

-   [ ] Strava feasibility and policy review is complete.
-   [ ] If approved and implemented, Strava passes its integration
    acceptance criteria.
-   [ ] If not approved, the no-go or deferred outcome is documented.
-   [ ] Existing HealthKit and Health Connect workflows continue to
    pass.

### Content and exports

-   [ ] Selected activity types have tested normalized mappings.
-   [ ] New templates use the versioned template system.
-   [ ] New output presets have documented specifications.
-   [ ] Static and animated exports remain reliable on both platforms.

### Monetization and cloud

-   [ ] Premium feature decision is documented.
-   [ ] If monetization is implemented, purchase and entitlement
    behavior is tested.
-   [ ] Account/cloud decision is documented.
-   [ ] If cloud sync is implemented, data scope, conflict behavior,
    security and deletion are tested.
-   [ ] Deferred capabilities are not presented as shipped features.

### Privacy and operations

-   [ ] Analytics events are privacy-reviewed.
-   [ ] No raw workout or route data is sent through analytics.
-   [ ] Privacy and store disclosures match the actual product.
-   [ ] External provider dependencies have an owner and review date.
-   [ ] Release and fallback plans exist for optional integrations.

A documented decision to defer an optional feature is an acceptable
outcome. Phase 10 does not require every candidate feature to be built.

------------------------------------------------------------------------

## 15. Completion checklist and final project handoff

At the end of Phase 10, hand off:

1.  Phase 10 opportunity register.
2.  Strava feasibility and policy decision.
3.  Updated provider support matrix.
4.  Updated activity and metric coverage matrix.
5.  New template pack catalogue and version records.
6.  Additional export preset specifications.
7.  Monetization decision and entitlement documentation, if applicable.
8.  Account/cloud feasibility decision and architecture, if applicable.
9.  Analytics event catalogue and privacy review, if applicable.
10. Updated privacy and store disclosures.
11. Regression test results for both platforms.
12. Release notes and known-issues register.
13. External dependency and maintenance ownership register.
14. Final KUUVA product roadmap.

The final review should separate: - Features shipped. - Features
approved but deferred. - Features blocked by external approval. -
Features rejected after evaluation. - Remaining risks and maintenance
obligations.

------------------------------------------------------------------------

## 16. Final KUUVA architecture and product principles

The completed product should continue to follow these principles from
the master blueprint:

1.  **Creator-first:** creation and export remain the main experience.
2.  **Import, don't replace:** KUUVA uses existing workout sources
    rather than becoming another workout tracker.
3.  **Fast path to creation:** users can move from a completed workout
    to an export without navigating an unnecessary dashboard.
4.  **Beautiful by default:** templates produce strong results without
    requiring design skills.
5.  **Cross-platform consistency:** shared product behavior works on iOS
    and Android.
6.  **Native where necessary:** provider and media capabilities remain
    isolated behind platform adapters.
7.  **Privacy-conscious:** collect, retain and transmit as little
    personal data as possible.
8.  **Reliable exports:** images and videos are rendered and shared at
    the correct dimensions and quality.
9.  **Local-first by default:** cloud services are introduced only when
    a validated user need justifies them.
10. **Optional means optional:** external integrations, accounts and
    monetization do not become hidden dependencies of the core creation
    workflow.

------------------------------------------------------------------------

## 17. Final phase boundary

Phase 10 is the optional integration and growth phase.

**Included:** evaluation and selective implementation of Strava, more
activity types, richer templates, export options, premium features,
cloud/account capabilities and privacy-reviewed analytics.

**Not automatically included:** unapproved Strava access, mandatory
accounts, cloud upload of health history, social networking, live
workout tracking or any feature without a validated product need.

**Definition of done:** KUUVA has a clear, evidence-based growth
direction and any selected optional capabilities are implemented
responsibly, tested on iOS and Android, and consistent with the
local-first, creator-first product architecture.

------------------------------------------------------------------------

**End of KUUVA Phase 10 implementation plan**
