# KUUVA --- Phase 3: Shared Creation Foundation

**Document type:** Phase implementation guide\
**Product:** KUUVA\
**Phase:** 3 of 10\
**Status:** Ready for implementation\
**Platforms:** iOS and Android\
**Primary outcome:** A reusable template catalogue, creation project
model, editor state and shared static preview using deterministic
workout fixtures.

------------------------------------------------------------------------

## 1. Phase objective

Build the shared creation foundation that turns a selected workout into
a customizable visual composition.

This phase introduces the template system and the first version of the
creation workflow. It must establish reusable definitions and rendering
contracts rather than implementing each template as a separate
hard-coded screen.

At the end of Phase 3:

-   KUUVA has a small, curated template catalogue.
-   Each template declares its supported activities, required metrics,
    optional metrics and layout configuration.
-   Template compatibility is calculated from the selected workout's
    available data.
-   A user can select a workout, choose a compatible template and open
    an editor.
-   The editor stores customization in a structured creation project.
-   A shared static preview renders the selected template with fixture
    data.
-   The preview adapts when optional workout metrics are missing.
-   The experience runs on iOS and Android using the shared application
    code.

**This phase creates a preview only. Reliable image rendering, saving
and sharing are Phase 4.**

## 2. Product principles

Preserve the KUUVA product definition:

-   KUUVA is a fitness content creator, not a workout tracker or social
    network.
-   Creation should be fast and visually strong without requiring design
    skills.
-   Templates should be data-driven and reusable.
-   Workout data and visual layout must remain separate.
-   The same template definition should work on both platforms.
-   Missing metrics must not create fake values or broken layouts.
-   The first release should offer a small number of polished templates
    rather than a large low-quality catalogue.
-   Keep the interface minimal: light surfaces, restrained purple
    accent, clear typography and consistent spacing.

## 3. Scope

### 3.1 Included

-   Template domain model and versioning.
-   Template catalogue and fixture definitions.
-   Activity compatibility rules.
-   Required and optional metric declarations.
-   Template selection screen.
-   Creation project model.
-   Editor state and customization schema.
-   Shared rendering contract.
-   Static on-screen preview using fixture workouts.
-   Basic customization controls supported by the initial templates.
-   Preview states for unsupported or missing data.
-   Unit and component tests.
-   iOS and Android validation.

### 3.2 Excluded

-   Final high-resolution image export.
-   Saving rendered images to the photo library.
-   Native share sheet integration.
-   Animated video or timeline editing.
-   Video encoding or FFmpeg integration.
-   HealthKit and Health Connect integration.
-   Strava integration.
-   Backend template delivery or account synchronization.
-   Premium purchase flows.
-   Arbitrary freeform design tools or a professional-grade layer
    editor.

## 4. Dependencies and prerequisites

Before starting:

-   Phase 0 project setup is complete.
-   Phase 1 shared app foundation is in place.
-   Phase 2 workout library and detail experience are complete.
-   The normalized `Workout` model and fixture repository are available.
-   Shared navigation, design tokens and component conventions are
    established.
-   TypeScript strict mode, validation and tests are configured.

Reuse Phase 2 workout fixtures. Do not create a second unrelated workout
data model for the editor.

## 5. User journey

1.  User opens the workout library.
2.  User selects a workout.
3.  User taps **Create Story**.
4.  KUUVA evaluates available templates against the workout type and
    available metrics.
5.  User browses compatible templates.
6.  User selects a template.
7.  KUUVA creates a draft `CreationProject`.
8.  The editor displays a live static preview.
9.  User changes supported options such as theme, accent color, visible
    metrics or title.
10. Preview updates from the project state.
11. User can return to template selection or continue to the export
    phase when Phase 4 is available.

The experience should avoid unnecessary intermediate screens. The
selected workout must remain associated with the project throughout the
flow.

## 6. Template system architecture

### 6.1 Core rule

A template is a versioned definition of a visual composition. It is not
an isolated screen component with hard-coded workout values.

Template definitions describe:

-   Stable template ID.
-   Template version.
-   Display name and description.
-   Supported activity types.
-   Required and optional metrics.
-   Output aspect ratio and logical canvas dimensions.
-   Background and visual asset references.
-   Text and metric placement.
-   Layout constraints.
-   Theme and customization options.
-   Supported output modes, initially static preview.
-   Preview metadata such as thumbnail asset reference.

The template renderer receives normalized workout data, a template
definition and user customization. It must not query the workout
repository or any health provider itself.

### 6.2 Suggested types

Adapt names to the established Phase 2 domain conventions.

``` ts
export type WorkoutMetric =
  | 'duration'
  | 'distance'
  | 'pace'
  | 'speed'
  | 'activeEnergy'
  | 'totalEnergy'
  | 'averageHeartRate'
  | 'maxHeartRate'
  | 'elevationGain';

export type TemplateOutputMode = 'static';

export type TemplateAspectRatio =
  | 'portrait_4_5'
  | 'story_9_16'
  | 'square_1_1';

export interface TemplateDefinition {
  id: string;
  version: number;
  name: string;
  description: string;

  supportedActivityTypes: ActivityType[];
  requiredMetrics: WorkoutMetric[];
  optionalMetrics: WorkoutMetric[];

  aspectRatio: TemplateAspectRatio;
  canvasWidth: number;
  canvasHeight: number;

  previewAsset?: string | null;
  background: TemplateBackground;
  layout: TemplateLayout;

  customization: TemplateCustomizationSchema;
  outputModes: TemplateOutputMode[];
}

export interface TemplateBackground {
  type: 'solid' | 'gradient' | 'image';
  value: string;
}

export interface TemplateLayout {
  elements: TemplateElement[];
}

export type TemplateElement =
  | MetricTextElement
  | TitleTextElement
  | ActivityLabelElement
  | DecorativeElement;

export interface MetricTextElement {
  id: string;
  type: 'metric';
  metric: WorkoutMetric;
  x: number;
  y: number;
  width: number;
  height: number;
  styleToken: string;
}

export interface TitleTextElement {
  id: string;
  type: 'title';
  x: number;
  y: number;
  width: number;
  height: number;
  styleToken: string;
}

export interface ActivityLabelElement {
  id: string;
  type: 'activityLabel';
  x: number;
  y: number;
  width: number;
  height: number;
  styleToken: string;
}

export interface DecorativeElement {
  id: string;
  type: 'decoration';
  asset: string;
  x: number;
  y: number;
  width: number;
  height: number;
}
```

The example is an architectural starting point, not a mandate to expose
arbitrary coordinates as user-editable controls. Keep template layout
constrained and predictable.

### 6.3 Metric availability

Create one shared function that determines whether a workout contains a
usable value for a metric.

For example:

``` ts
export function hasWorkoutMetric(
  workout: Workout,
  metric: WorkoutMetric
): boolean;
```

Rules:

-   A metric is available only when its source or derived value is
    valid.
-   `null` and `undefined` mean unavailable.
-   Zero should be treated according to the metric's domain semantics,
    not blindly converted into "missing" or "available".
-   Pace requires a meaningful distance and duration unless a valid pace
    is explicitly present.
-   Speed follows the same principle.
-   Do not derive pace for strength training, yoga or other non-distance
    activities.
-   Do not use placeholder values to satisfy template requirements.

## 7. Template compatibility

Create a central compatibility evaluator.

Suggested contract:

``` ts
export interface TemplateCompatibility {
  compatible: boolean;
  missingRequiredMetrics: WorkoutMetric[];
  availableOptionalMetrics: WorkoutMetric[];
  unavailableOptionalMetrics: WorkoutMetric[];
  reason?: string;
}

export function evaluateTemplateCompatibility(
  template: TemplateDefinition,
  workout: Workout
): TemplateCompatibility;
```

Evaluation order:

1.  Check whether the activity type is supported.
2.  Check whether every required metric is available.
3.  Collect optional metrics that are available.
4.  Record optional metrics that are unavailable.
5.  Return a compatibility result and a user-readable reason where
    needed.

Do not show incompatible templates as selectable by default. If the
product design later chooses to show locked or unavailable templates,
clearly explain why and do not allow a broken editor transition.

A template should generally avoid making a metric required unless the
composition genuinely depends on it.

## 8. Initial template catalogue

Start with a small set of polished templates. The names below are
working labels and can be refined during visual design.

Recommended initial catalogue:

  ------------------------------------------------------------------------
  Template          Visual purpose     Suitable          Metric emphasis
                                       activities        
  ----------------- ------------------ ----------------- -----------------
  Clean Stats       Minimal typography Most supported    Duration plus
                    and clear          activities        available
                    hierarchy                            activity metrics

  Distance Focus    Large distance-led Running, walking, Distance,
                    composition        cycling, hiking,  duration, pace or
                                       swimming          speed

  Performance       Data-forward recap Running, cycling  Duration,
                                       and selected      pace/speed, heart
                                       activities        rate

  Training Session  Strength-session   Strength and      Duration, energy
                    recap              functional        and heart rate
                                       training          when available

  Editorial         Image-led,         Broad activity    Activity, date
                    restrained         support           and selected
                    typography                           available metrics
  ------------------------------------------------------------------------

For each definition:

-   Declare supported activities.
-   Declare required and optional metrics.
-   Define the aspect ratio.
-   Define the logical canvas dimensions.
-   Define all text and metric elements.
-   Declare customization options.
-   Provide a thumbnail or preview asset if available.
-   Add fixture-based visual tests or snapshot coverage where
    appropriate.

Avoid duplicating template definitions just to change one color. Use a
shared definition with explicit customization options when the layouts
are genuinely the same.

## 9. Creation project model

The user's choices must be stored separately from the template
definition and workout record.

Suggested model:

``` ts
export interface CreationProject {
  id: string;
  workoutId: string;
  templateId: string;
  templateVersion: number;

  titleOverride?: string | null;
  customization: CreationCustomization;

  createdAt: string;
  updatedAt: string;
}

export interface CreationCustomization {
  themeId: string;
  accentColor?: string | null;
  backgroundOverride?: string | null;
  visibleMetrics: WorkoutMetric[];
  titleVisible: boolean;
  activityLabelVisible: boolean;
}
```

Important rules:

-   Store `workoutId`, not a copied workout object.
-   Store the selected template ID and version.
-   Keep template definitions immutable at runtime.
-   Store only user overrides in the project.
-   Use stable project IDs.
-   Update `updatedAt` when user changes are committed.
-   Keep the model extensible for future editor controls without adding
    speculative video settings now.
-   Do not persist generated image files in this phase.

If draft persistence already exists in the app architecture, use it.
Otherwise, keep project state in the established state layer and record
durable draft persistence as a future requirement. Do not introduce a
new storage mechanism without review.

## 10. Editor state and behavior

The editor should be a constrained template editor, not a blank canvas.

### 10.1 Initial controls

Implement only controls that can be reflected reliably in the preview:

-   Theme selection, where a template supports more than one theme.
-   Accent color selection from a small curated palette.
-   Show/hide supported optional metrics.
-   Show/hide title.
-   Show/hide activity label.
-   Edit title text if the template allows it.

Do not expose a control unless it changes the preview. Do not add inert
controls for future features.

### 10.2 State flow

The selected project is the source of truth for editor customization.

When a control changes:

1.  Update the project customization.
2.  Recompute the effective template data.
3.  Re-render the preview.
4.  Keep the workout and template identity unchanged.

Do not mutate the template definition or workout object.

### 10.3 Navigation behavior

-   Back from editor returns to template selection for the same workout.
-   Changing template should create or update the project in a
    predictable way.
-   If changing templates invalidates a customization option, reset only
    that option and preserve compatible choices.
-   Handle missing workout or template IDs with a clear recovery path.
-   Avoid losing editor state during ordinary navigation.

## 11. Shared rendering contract

### 11.1 Separation of responsibilities

Use three distinct inputs:

1.  Normalized workout data.
2.  Immutable template definition.
3.  User customization.

The rendering layer combines them into a render-ready view model or
scene description.

Suggested contract:

``` ts
export interface TemplateRenderInput {
  workout: Workout;
  template: TemplateDefinition;
  customization: CreationCustomization;
}

export interface RenderedTemplateModel {
  templateId: string;
  aspectRatio: TemplateAspectRatio;
  background: TemplateBackground;
  elements: RenderedTemplateElement[];
}

export function buildTemplateRenderModel(
  input: TemplateRenderInput
): RenderedTemplateModel;
```

The exact rendering technology should follow the decision recorded in
Phase 0. The master blueprint proposes React Native Skia for
high-quality graphics, but Phase 3 should validate the shared contract
and preview behavior before Phase 4 builds the production export
pipeline.

### 11.2 Missing metric behavior

-   Omit unavailable optional metric elements.
-   Never render `0`, `null`, `undefined` or `NaN` as a substitute.
-   Preserve visual balance when an element is omitted.
-   Required metric absence should prevent normal template selection.
-   Format metrics through the shared Phase 2 formatting utilities.
-   Do not duplicate unit conversion or date formatting inside template
    components.

### 11.3 Preview and export alignment

The preview must use the same template definition and render model
intended for the Phase 4 export pipeline.

Do not build a preview with unrelated UI components and later create a
separate export-only layout. That creates two designs that drift apart.

The on-screen preview may be scaled to fit the device, but its logical
aspect ratio and layout coordinates must remain tied to the template
canvas.

### 11.4 Preview limitations

This phase only needs a reliable on-screen static preview. It does not
need:

-   Full-resolution export.
-   File encoding.
-   Media-library permissions.
-   Share sheet.
-   Video playback.
-   Route-map animation.

## 12. Screens and UX

### 12.1 Template selection

Recommended layout:

-   Header with selected workout context.
-   Compact workout summary.
-   Template categories or a small filter row.
-   Template preview tiles with consistent dimensions.
-   Template name and short description.
-   Clear selection state.
-   Continue action.

Show compatible templates first. Do not overwhelm the user with a large
catalogue.

### 12.2 Editor

Recommended layout:

-   Top navigation with Back and a concise screen title.
-   Large central preview maintaining the template aspect ratio.
-   Compact customization controls below the preview or in a bottom
    panel.
-   Clear indication of the selected template.
-   Continue action to Phase 4 export when implemented; until then, use
    a preview-only completion state or omit the action.

The preview should be the visual focus. Controls should not push it into
a tiny area.

### 12.3 Empty and error states

Handle:

-   No compatible templates for the workout.
-   Template definition unavailable or invalid.
-   Selected workout not found.
-   Invalid project state.
-   Preview generation failure.
-   Missing preview asset.

Provide a clear way back to workout selection or template selection.
Preserve project customization where possible.

## 13. Suggested file structure

Adapt this to the actual repository. Do not create empty folders merely
to match the diagram.

``` text
src/
├── domain/
│   ├── models/
│   │   ├── template.ts
│   │   └── creation-project.ts
│   ├── rules/
│   │   ├── template-compatibility.ts
│   │   └── workout-metric-availability.ts
│   └── repositories/
│       └── template-repository.ts
│
├── data/
│   ├── fixtures/
│   │   └── templates.ts
│   └── repositories/
│       └── fixture-template-repository.ts
│
├── features/
│   ├── templates/
│   │   ├── components/
│   │   │   ├── template-card.tsx
│   │   │   └── template-category-filter.tsx
│   │   └── screens/
│   │       └── template-selection-screen.tsx
│   └── editor/
│       ├── components/
│       │   ├── template-preview.tsx
│       │   ├── editor-controls.tsx
│       │   └── metric-visibility-control.tsx
│       ├── hooks/
│       │   └── use-creation-project.ts
│       └── screens/
│           └── editor-screen.tsx
│
├── rendering/
│   ├── models/
│   │   └── rendered-template-model.ts
│   ├── build-template-render-model.ts
│   └── templates/
│       └── ...
│
└── state/
    └── creation-project-store.ts
```

## 14. Implementation sequence

### Task 1 --- Review Phase 2 contracts

-   Confirm the final Workout model.
-   Confirm metric field names and unit conventions.
-   Reuse Phase 2 formatters.
-   Confirm the navigation path from workout detail.

**Deliverable:** documented input contract for template and editor work.

### Task 2 --- Define template types and validation

-   Add template and element types.
-   Add runtime schema validation.
-   Add template versioning.
-   Add activity and metric declarations.
-   Add template repository interface.

**Deliverable:** validated template contract.

### Task 3 --- Implement compatibility rules

-   Add metric availability helpers.
-   Add activity compatibility checks.
-   Add required/optional metric evaluation.
-   Add unit tests for each activity and missing-data case.

**Deliverable:** deterministic template compatibility engine.

### Task 4 --- Add initial templates

-   Implement the initial curated definitions.
-   Define canvas dimensions and aspect ratios.
-   Define backgrounds and layout elements.
-   Add customization schemas.
-   Add thumbnail assets or consistent placeholders.

**Deliverable:** fixture-backed template catalogue.

### Task 5 --- Add creation project state

-   Define the creation project model.
-   Add project creation from a workout and template.
-   Add customization update actions.
-   Add stable project identity and timestamps.
-   Handle template changes and incompatible customization values.

**Deliverable:** predictable editor state model.

### Task 6 --- Build template selection

-   Add the Create Story entry point from workout detail.
-   Load templates through the template repository.
-   Evaluate compatibility.
-   Display compatible template tiles.
-   Handle no-compatible-template state.
-   Navigate to editor with stable IDs.

**Deliverable:** working template selection flow.

### Task 7 --- Build editor and preview

-   Build the shared render-model function.
-   Render the selected template at its logical aspect ratio.
-   Add supported customization controls.
-   Update preview from project state.
-   Hide missing optional metrics.
-   Handle preview errors and invalid project state.

**Deliverable:** working static preview editor.

### Task 8 --- Validate both platforms

-   Run typecheck, lint and tests.
-   Build and launch iOS.
-   Build and launch Android.
-   Validate preview scaling and scrolling.
-   Test small and large screen sizes.
-   Confirm the preview and controls remain usable with system text
    scaling.

**Deliverable:** Phase 3 demo on both platforms.

### Task 9 --- Document and hand off

-   Document template schema and versioning.
-   Document compatibility rules.
-   Document creation project state.
-   Document render-model contract.
-   Record unresolved preview/export technology decisions.

**Deliverable:** Phase 3 handoff notes.

## 15. Testing plan

### 15.1 Template model tests

-   Valid template parses.
-   Invalid template is rejected.
-   Unsupported activity type is rejected.
-   Required and optional metrics are represented correctly.
-   Template version is present and positive.
-   Invalid canvas dimensions are rejected.
-   Duplicate element IDs are rejected if the schema requires
    uniqueness.

### 15.2 Compatibility tests

-   Supported activity with all required metrics is compatible.
-   Unsupported activity is incompatible.
-   Missing required metric is incompatible.
-   Missing optional metric remains compatible.
-   Null and absent metrics are treated consistently.
-   Non-distance activity does not gain a derived pace.
-   Metric availability is based on valid values.

### 15.3 Creation project tests

-   Project is created with correct workout and template IDs.
-   Template version is stored.
-   Customization updates do not mutate the template definition.
-   Compatible options are preserved when changing templates.
-   Incompatible options are reset safely.
-   `updatedAt` changes when a project edit is committed.

### 15.4 Rendering model tests

-   Render model uses the selected template and workout.
-   Available metrics are formatted correctly.
-   Missing optional metrics are omitted.
-   Required metric absence produces a controlled failure or
    incompatibility result.
-   Aspect ratio and canvas dimensions match the template definition.
-   User customization is applied without mutating source inputs.

### 15.5 UI workflow tests

-   Create Story opens template selection for the selected workout.
-   Compatible templates are shown.
-   Incompatible templates cannot be selected.
-   Selecting a template opens the editor.
-   Customization updates preview.
-   Back navigation preserves the selected workout.
-   Missing workout/template shows recovery state.
-   No-compatible-template state is understandable.

## 16. Acceptance criteria

-   [ ] Template definitions are data-driven and versioned.
-   [ ] Template validation is implemented.
-   [ ] Activity and metric compatibility is centralized and tested.
-   [ ] Initial template catalogue contains a small, curated set of
    definitions.
-   [ ] Template selection is connected to the Phase 2 workout detail
    flow.
-   [ ] Creation project model is separate from workout and template
    definitions.
-   [ ] Editor state stores only user customization.
-   [ ] Shared render-model contract exists.
-   [ ] Static preview uses the template definition and normalized
    workout data.
-   [ ] Preview updates when supported customization changes.
-   [ ] Missing optional metrics are omitted gracefully.
-   [ ] Required metric absence prevents broken template selection.
-   [ ] Preview aspect ratio is correct.
-   [ ] Unit and component tests pass.
-   [ ] TypeScript strict checks and lint pass.
-   [ ] iOS and Android builds remain healthy.
-   [ ] No real health provider calls or permissions are introduced.
-   [ ] No final image export or video encoding is introduced.
-   [ ] No template screen contains hard-coded workout values.

## 17. Risks and decisions

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Template definitions become         Keep definitions data-driven and
  screen-specific                     rendering independent from
                                      navigation

  Compatibility rules become          Centralize metric availability and
  scattered                           compatibility evaluation

  Editor scope expands into a full    Start with constrained options
  design tool                         declared by each template

  Preview differs from final export   Reuse the same render model and
                                      template contract in Phase 4

  Missing metrics break composition   Test incomplete fixtures and omit
                                      optional elements gracefully

  Template changes invalidate saved   Store template version in the
  drafts                              project and define migration
                                      behavior before changing schemas
  -----------------------------------------------------------------------

## 18. Phase 3 completion handoff

Before starting Phase 4, provide:

1.  Final template definition types and validation schema.
2.  Initial template catalogue and preview assets.
3.  Compatibility evaluator and tests.
4.  Creation project model and state actions.
5.  Template selection and editor routes.
6.  Shared render-model contract.
7.  Preview implementation and test results.
8.  iOS and Android build status.
9.  Known limitations and unresolved export decisions.

## 19. Phase 4 preview

The next phase is **Shared Static Export**.

It will take the template and render-model foundation created here and
make it production-ready:

-   High-quality image rendering.
-   Exact output dimensions and aspect ratios.
-   PNG/JPEG export decisions.
-   Saving to the device media library.
-   Native share sheet integration.
-   Export progress, cancellation and failure handling.
-   File naming, temporary-file cleanup and export history.

Phase 4 remains focused on static images. Animated video is a later
phase.

------------------------------------------------------------------------

**End of Phase 3 implementation guide**
