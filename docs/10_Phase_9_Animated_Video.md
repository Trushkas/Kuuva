# KUUVA --- Phase 9: Animated Video

**Document type:** Phase implementation plan\
**Product:** KUUVA\
**Phase:** 9 of 10\
**Focus:** Animated templates, route-map animation, video rendering and
encoding\
**Status:** Implementation specification\
**Platforms:** iOS and Android

------------------------------------------------------------------------

## 1. Phase objective

Phase 9 extends KUUVA from static fitness graphics into animated workout
stories.

Users should be able to select a completed workout, choose an animated
template, customize its visual style and motion, preview the story,
render a video and export it to their device or share it through the
native share sheet.

The video experience should build on the stable foundations from earlier
phases:

-   The normalized workout model and local repositories.
-   HealthKit and Health Connect integrations.
-   The shared template-definition and editor models.
-   The visual design system and static rendering concepts.
-   The static export workflow and error-handling conventions.
-   The real-device quality baselines established in Phase 8.

The central product experience is a creator tool, not a workout
recorder. Video creation operates on completed workouts already imported
into KUUVA.

**Primary outcome:** KUUVA can create, preview, render, save and share
polished animated workout videos on both iOS and Android, with
consistent content and predictable output quality.

------------------------------------------------------------------------

## 2. Product behavior and design direction

### 2.1 Core video creation journey

1.  User selects a completed workout.
2.  KUUVA displays compatible animated templates.
3.  User chooses a template.
4.  User customizes the content, map style, route appearance, animation
    and supported visual elements.
5.  User previews the story.
6.  User selects an output preset.
7.  KUUVA renders and encodes the video.
8.  User previews the rendered file.
9.  User saves the video or opens the native share sheet.

The user must be able to return to editing without losing the creation
project.

### 2.2 KUUVA visual direction

Preserve the established KUUVA visual language:

-   Minimal, clean application UI.
-   Light interface with restrained purple accent.
-   Clear typography and generous spacing.
-   Strong visual templates rather than an unnecessarily complicated
    editor.
-   Motion that supports the workout story instead of distracting from
    it.
-   Consistent preview and exported output.

The editor may offer rich visual customization, but controls should
remain organized and understandable. Do not expose a professional
video-editing timeline unless a concrete template workflow requires it.

### 2.3 Map-led story direction

For route-based activities, the animated route map is a key visual
element, not an optional decorative afterthought.

A route-focused story may include:

-   A map background.
-   A route line progressively drawn over the map.
-   Start and finish markers.
-   A moving position marker synchronized with route progress.
-   Optional distance, duration, pace and elevation callouts.
-   A clear opening and finishing composition.

A cinematic template may combine a photo or video-style background with
a route map and workout statistics. A Map Story template may use the map
as the dominant canvas.

Do not imply that every workout has GPS route data. Route-dependent
templates must be unavailable or adapt gracefully when route data is
missing.

------------------------------------------------------------------------

## 3. Prerequisites

Complete the following before starting Phase 9:

-   Phase 0: Project decisions and setup.
-   Phase 1: Shared foundation.
-   Phase 2: Shared workout experience.
-   Phase 3: Shared creation foundation.
-   Phase 4: Shared static export.
-   Phase 5: iOS native integration.
-   Phase 6: Android native integration.
-   Phase 7: Cross-platform integration.
-   Phase 8: Quality and MVP release.

The following must be stable:

-   Normalized workout model and local persistence.
-   Provider-independent workout repository.
-   Source attribution and duplicate handling.
-   Versioned template definitions.
-   Shared editor and creation-project state.
-   Static preview and export behavior.
-   Error handling, privacy controls and real-device performance
    baselines.
-   A release-quality baseline for both platforms.

Phase 9 should reuse existing contracts. Do not redesign the workout
model or replace the static renderer merely to introduce video.

------------------------------------------------------------------------

## 4. Scope

### 4.1 Included

1.  Animated template capability in the template model.
2.  Video-specific scene and timeline configuration.
3.  Animated workout story templates.
4.  Route geometry processing and route-map rendering.
5.  Route progression and marker animation.
6.  Animation controls and editor experience.
7.  Video preview and playback controls.
8.  Rendering pipeline and frame generation.
9.  Native video encoding on iOS and Android.
10. Audio policy and optional soundtrack support where licensing and
    implementation permit.
11. Output presets, quality settings and file-size handling.
12. Export progress, cancellation, failure recovery and cleanup.
13. Saving video files and native sharing.
14. Cross-platform visual and output validation.
15. Performance profiling and device compatibility testing.

### 4.2 Explicitly out of scope

-   Recording workouts or live GPS tracking.
-   Live route navigation.
-   A full multi-track professional video editor.
-   User-uploaded music catalogue or streaming service integration.
-   Cloud video rendering.
-   Cloud media storage or cross-device project sync.
-   Social feed or in-app publishing network.
-   Strava integration, which remains in Phase 10 and subject to
    approval.
-   Subscription and premium purchase flows.
-   AI-generated video or generative editing unless separately approved.
-   Replacing the static image workflow from Phase 4.

Static image export must remain functional throughout Phase 9.

------------------------------------------------------------------------

## 5. Technical architecture

### 5.1 Shared and native responsibilities

Keep template logic and product behavior shared. Use native
rendering/encoding capabilities behind a stable interface where
platform-specific media APIs are required.

``` text
Shared React Native UI
        |
        v
Video creation use cases
        |
        +-------------------------------+
        |                               |
        v                               v
Shared workout / route model       Shared template and scene model
        |                               |
        +---------------+---------------+
                        |
                        v
                Video render plan
                        |
             +----------+----------+
             |                     |
             v                     v
       iOS render adapter    Android render adapter
       Swift / native APIs   Kotlin / native APIs
             |                     |
             v                     v
       Video encoder         Video encoder
             |                     |
             +----------+----------+
                        |
                        v
             MP4 output / local file
                        |
                        v
             Shared save and share flow
```

The exact native rendering and encoding technology must be validated
against current React Native, Expo and OS compatibility before adoption.
The master blueprint proposes an FFmpeg-based native integration or a
maintained compatible library. Do not assume a particular library is
compatible without a proof of concept.

### 5.2 Architecture boundaries

**Shared TypeScript layer owns:** - Video template definitions. - Scene
configuration. - Timeline and duration rules. - Animation parameters. -
Workout-to-scene data mapping. - Route simplification and normalized
route geometry where practical. - Output preset definitions. - Export
job state and user-facing progress model. - Validation and compatibility
rules.

**Native platform layer owns:** - Platform-specific rendering or frame
composition where required. - Hardware/software encoder selection. -
Audio/video muxing. - Temporary file management. - Native media-library
save behavior where necessary. - Native cancellation and resource
cleanup. - Platform-specific error translation.

**UI components must not call native encoder APIs directly.** They
invoke shared use cases through a video-export interface.

### 5.3 Proposed modules

Add to the existing feature-oriented structure only when needed:

``` text
src/
├── features/
│   └── video/
│       ├── components/
│       ├── screens/
│       ├── hooks/
│       ├── state/
│       └── use-cases/
├── domain/
│   ├── models/
│   │   ├── video-template.ts
│   │   ├── video-scene.ts
│   │   └── export-job.ts
│   └── rules/
│       ├── video-compatibility.ts
│       └── timeline-validation.ts
├── rendering/
│   ├── animation/
│   ├── route/
│   ├── scene/
│   ├── video/
│   │   ├── render-plan/
│   │   ├── frame-composition/
│   │   └── export/
│   └── templates/
└── integrations/
    └── media/
        ├── video-renderer.ts
        └── media-library.ts

modules/
├── healthkit/
├── health-connect/
└── video-export/
    ├── ios/
    └── android/
```

The folder names are proposed boundaries, not a requirement to create
empty directories in advance. Keep platform implementation details
inside the native module.

------------------------------------------------------------------------

## 6. Video domain contracts

Define the contracts before implementing individual templates. Reuse
existing `Workout`, `TemplateDefinition` and `CreationProject` models
where possible.

### 6.1 VideoTemplateDefinition

A video template should describe:

  Field                           Description
  ------------------------------- -----------------------------------------------
  id                              Stable template identifier
  version                         Template definition version
  title                           User-facing template name
  description                     Short explanation of the visual result
  supportedActivityTypes          Supported normalized activity categories
  requiredMetrics                 Metrics required for this template
  optionalMetrics                 Metrics that can be shown when available
  requiresRoute                   Whether route geometry is required
  aspectRatios                    Supported output aspect ratios
  defaultDurationMs               Default video duration
  minDurationMs / maxDurationMs   Allowed duration range
  scenes                          Ordered scene definitions
  animationCapabilities           Supported motion controls
  audioPolicy                     Whether audio is absent, optional or required
  outputProfiles                  Supported resolution and frame-rate profiles

Template definitions must be versioned. A saved project should retain
enough information to reopen or migrate its configuration when a
template changes.

### 6.2 VideoScene

A scene represents a timed visual composition.

Suggested fields:

  Field          Description
  -------------- ----------------------------------------------
  id             Stable scene identifier
  startMs        Start time on the template timeline
  durationMs     Scene duration
  background     Background asset, color or map configuration
  layers         Ordered visual layers
  transitions    Entry and exit transition definitions
  animation      Scene-level animation configuration
  dataBindings   Workout metrics and labels used in the scene

Layer types may include: - Background image or color. - Map surface. -
Route line. - Start/finish markers. - Moving route marker. - Text and
metric blocks. - Decorative shapes. - Optional brand mark.

Keep the layer model constrained and validated. Do not build an
arbitrary design-programming language.

### 6.3 Animation configuration

Use deterministic, serializable animation definitions.

Potential animation types: - Fade. - Slide. - Scale. - Route draw. -
Marker travel. - Number count-up. - Subtle pulse. - Background pan or
zoom. - Scene transition.

Each animation should define: - Start time. - Duration. - Easing
curve. - Start and end values or normalized progress. - Whether it can
be disabled. - Reduced-motion behavior where applicable.

Animation output must be deterministic for a given template version,
workout, customization and render profile.

### 6.4 ExportJob

Suggested fields:

  -----------------------------------------------------------------------
  Field                               Description
  ----------------------------------- -----------------------------------
  id                                  Stable export job ID

  creationProjectId                   Source creation project

  status                              queued, preparing, rendering,
                                      encoding, finalizing, completed,
                                      failed or cancelled

  progress                            Normalized progress from 0 to 1
                                      when available

  outputProfile                       Resolution, aspect ratio, frame
                                      rate and format

  outputUri                           Local output reference after
                                      completion

  startedAt                           Start time

  completedAt                         Completion time

  errorCode                           Stable internal error code

  retryable                           Whether retry is supported
  -----------------------------------------------------------------------

Do not persist transient native objects or encoder handles in the shared
database.

### 6.5 Route model

Reuse the route model from the native integration phases. If the current
model is insufficient, extend it through an explicit migration and
document the reason.

Route points should contain only the fields needed for map rendering and
animation, such as: - Latitude and longitude. - Timestamp or elapsed
time where available. - Optional elevation. - Optional accuracy metadata
if relevant to filtering.

Keep route data local. Do not log coordinates or include real route
samples in test fixtures committed to source control.

------------------------------------------------------------------------

## 7. Route preparation and map rendering

Route rendering is one of the most important technical parts of KUUVA's
animated story experience.

### 7.1 Input validation

Before rendering: - Confirm that route data exists. - Validate
coordinate ranges. - Remove invalid points. - Handle repeated or
near-identical points. - Detect insufficient points for a meaningful
route. - Handle missing timestamps. - Handle discontinuities and
implausible jumps conservatively. - Preserve the original stored route;
create a render-specific processed representation.

Do not silently invent route points to make a route look complete.

### 7.2 Route simplification

Large route datasets can make frame rendering expensive.

Implement a route simplification strategy that: - Preserves the visible
route shape. - Uses a tolerance appropriate to the output map scale. -
Avoids removing important turns and endpoints. - Produces stable output
for the same input. - Does not mutate the original route data.

Benchmark simplification against representative route lengths and
densities. Document the chosen algorithm and tolerance behavior.

### 7.3 Map projection and viewport

Define a consistent map coordinate pipeline:

1.  Validate route coordinates.
2.  Determine route bounds.
3.  Select an appropriate map projection for the supported geographic
    range.
4.  Fit the route into the map viewport.
5.  Apply padding for markers and labels.
6.  Convert route coordinates into render-space coordinates.
7.  Generate a simplified path for the selected output resolution.

Handle edge cases such as: - Routes crossing the antimeridian. - Routes
near high latitudes. - Very short routes. - Routes with outlier
points. - Routes with a narrow or extremely wide bounding box.

If these cases are not supported in the initial implementation, define a
safe fallback rather than allowing broken layouts.

### 7.4 Map background source

Choose and document the map-rendering source before implementation.

Evaluate: - Offline/local rendering capability. - Attribution
requirements. - Licensing and permitted video export use. - Network
requirements. - Tile caching policy. - Style customization. - Static
frame capture support. - Performance and memory cost. - Privacy
implications of sending map viewport coordinates to a remote service.

Do not assume that map tiles or imagery may be freely cached, captured
or embedded in exported videos. Confirm the provider's current terms and
attribution rules.

Provide a fallback map style when a remote map source is unavailable,
where the product design permits it. A simplified vector route canvas
may be preferable to failing the entire export.

### 7.5 Route animation

The route animation should be driven by normalized timeline progress.

For each frame: - Calculate normalized progress within the route
animation interval. - Determine the route position corresponding to that
progress. - Draw the route segment up to the current position. - Place
the moving marker at the interpolated location. - Keep start and finish
markers visually distinct. - Synchronize any distance or metric callouts
with the same progress model.

If route timestamps exist and are reliable, animation may use
elapsed-time progression. If they do not, use distance-based
progression. Do not imply that uniform distance progression represents
actual speed variation.

### 7.6 Route map styles

Start with a small curated set: - Light. - Dark. - Minimal / low-detail.

Satellite imagery should be considered only after licensing,
attribution, privacy and export behavior are validated. It is not a
release requirement for the first animated-video implementation.

### 7.7 Route animation controls

Expose a constrained set of controls: - Route color. - Route
thickness. - Start and finish marker visibility. - Moving marker
visibility. - Animation style: draw, flow or subtle pulse where
supported. - Map style. - Map zoom / framing where supported.

Avoid exposing technical projection or geometry parameters to the user.

------------------------------------------------------------------------

## 8. Video template catalogue

Implement a small, curated set of templates that prove the system rather
than a large catalogue of repetitive variations.

Suggested initial template families:

### 8.1 Cinematic Route

-   Photo or cinematic background.
-   Route map as a clear visual layer.
-   Workout title and date.
-   Distance and duration.
-   Optional pace and elevation.
-   Progressive route drawing.
-   Restrained transitions and final workout summary.

### 8.2 Map Story

-   Map is the main composition.
-   Route progressively draws across the canvas.
-   Start and finish markers.
-   Moving position marker.
-   Optional distance progression.
-   Final route overview and workout metrics.

### 8.3 Stats Focus

-   Strong typography and metric hierarchy.
-   Animated distance, duration and pace callouts.
-   Minimal route thumbnail if route data exists.
-   Works for supported activities without GPS route data when required
    metrics are available.

### 8.4 Minimal Motion

-   Clean background.
-   Few high-impact metrics.
-   Subtle fade and slide transitions.
-   Optional route line.
-   Short duration suitable for social sharing.

### 8.5 Activity-specific variations

Templates may adapt by activity type: - Running. - Walking. - Cycling. -
Other supported workout categories only where the visual and metric
rules are meaningful.

Do not force running-specific metrics or route assumptions onto gym or
non-distance activities.

------------------------------------------------------------------------

## 9. Editor and customization experience

The editor should make the video result understandable without exposing
unnecessary complexity.

### 9.1 Editor layout

Suggested structure:

1.  Video preview area.
2.  Playback controls.
3.  Timeline or scene strip.
4.  Customization sections.
5.  Export action.

On smaller devices, prioritize the preview and use compact collapsible
control groups.

### 9.2 Customization groups

**Template** - Change template. - View template description and
requirements.

**Map** - Map style. - Route color. - Route thickness. - Start/finish
markers. - Moving marker. - Route animation style.

**Content** - Show/hide supported metrics. - Edit display title where
allowed. - Choose unit display preference. - Select metric layout
variation.

**Style** - Background or photo selection where supported. - Accent
color within template constraints. - Typography preset. - Light/dark
template variation where available.

**Motion** - Animation intensity or speed preset. - Scene transition
style. - Route draw behavior. - Reduce or disable optional motion.

**Audio** - Mute or enable supported audio. - Choose an included,
licensed track only if a properly licensed audio library is part of the
approved product scope. - Control audio level where supported.

Do not offer an audio catalogue until rights, licensing, storage,
attribution and platform behavior are resolved. The initial
implementation may ship without music.

### 9.3 Editor state

Persist user choices in the `CreationProject` or a versioned
video-specific configuration.

Requirements: - Switching templates validates or resets incompatible
settings predictably. - Missing route data disables route-specific
controls. - Missing metrics are hidden or handled through template
fallback rules. - Leaving the editor preserves project state. - A failed
render does not erase customizations. - A template update does not
silently rewrite an existing project.

### 9.4 Timeline interaction

For the initial release, use a constrained timeline: - Show scene
sequence and duration. - Allow supported scene duration adjustments
only. - Allow reordering only if the template explicitly supports it. -
Keep transitions template-defined unless the editor exposes a validated
option.

Do not implement arbitrary multi-track clip editing in this phase.

------------------------------------------------------------------------

## 10. Preview and playback

### 10.1 Preview requirements

-   Preview should reflect the selected template and customization.
-   Playback, pause and restart controls should be available.
-   Current timeline position should be visible.
-   Route progression and metric animations should stay synchronized.
-   Preview should support the selected aspect ratio.
-   Missing data should be handled exactly as it will be in the final
    render.

### 10.2 Preview versus export

The preview may use reduced resolution or simplified map detail for
responsiveness. The final export must use the selected output profile.

Both must share: - Scene definitions. - Timeline calculations. -
Animation curves. - Data bindings. - Route progression logic. -
Typography and layout constraints.

Do not create a separate animation implementation for preview and
export. Differences should be limited to documented preview-quality
settings, not timing or composition.

### 10.3 Playback performance

-   Avoid rebuilding every scene unnecessarily.
-   Cache reusable static layers.
-   Release preview resources when leaving the editor.
-   Avoid keeping full-resolution export frames in memory.
-   Handle app backgrounding and playback interruption.
-   Provide a clear loading state while the preview is prepared.

------------------------------------------------------------------------

## 11. Rendering and encoding pipeline

### 11.1 Render pipeline stages

Use explicit stages so progress, errors and cancellation can be
represented.

1.  Validate project and template.
2.  Resolve workout and route data.
3.  Prepare map assets and attribution.
4.  Build the deterministic render plan.
5.  Prepare fonts and visual assets.
6.  Render frames or native scenes.
7.  Encode video and optional audio.
8.  Finalize container metadata.
9.  Validate the output file.
10. Move the completed file to managed temporary/export storage.
11. Offer preview, save and share actions.

### 11.2 Frame generation

The render system must: - Render at the selected output dimensions. -
Use a deterministic frame timestamp. - Use the same scene model as
preview. - Handle transparent or unsupported effects according to the
selected encoder pipeline. - Release frame buffers promptly. - Avoid
accumulating all frames in memory. - Handle render cancellation. -
Report progress without flooding the UI with updates.

### 11.3 Frame rate and duration

Start with a small number of validated profiles. A practical initial
target is 30 frames per second. Add 60 fps only if the full rendering
and encoding pipeline can maintain the required quality and performance
on supported devices.

Suggested initial duration presets: - Short: approximately 10 seconds. -
Standard: approximately 15 seconds. - Extended: approximately 20
seconds.

These are product defaults to validate through user testing, not
mandatory limits. Template duration may vary within its declared bounds.

### 11.4 Encoding

The encoding layer must support: - MP4 container. - A widely supported
video codec selected after device compatibility testing. - Correct frame
rate and dimensions. - Correct rotation/orientation metadata. - Optional
audio track only when supported by the template and approved product
scope. - Finalization and validation before marking export complete.

Select codec and profile based on: - iOS and Android playback
compatibility. - Social platform compatibility. - Encoding speed. - File
size. - Visual quality. - Hardware encoder availability and reliability.

Do not hard-code assumptions about identical hardware encoder behavior
across platforms.

### 11.5 Output profiles

Use a small set of explicit presets.

  Preset     Aspect ratio     Suggested dimensions Intended use
  ---------- -------------- ---------------------- -----------------------------------
  Story      9:16                      1080 × 1920 Vertical social stories and reels
  Square     1:1                       1080 × 1080 Square social posts
  Portrait   4:5                       1080 × 1350 Portrait feed posts

These are initial target dimensions. Validate actual platform support,
encoder behavior and output size on real devices.

4K and high-frame-rate export are not MVP requirements for this phase.
Add them only after the 1080p pipeline is stable and device performance
has been measured.

### 11.6 File-size management

-   Estimate output size where feasible.
-   Avoid promising an exact file size before encoding.
-   Use sensible bitrate or quality profiles.
-   Warn when output may be large.
-   Handle low-storage conditions.
-   Validate that the output file is non-empty and playable before
    success.
-   Clean up partial files after cancellation or failure.

------------------------------------------------------------------------

## 12. Audio policy

Audio is optional and must not block the first working video pipeline.

If audio is implemented: - Use only audio assets with documented rights
for the intended distribution and export use. - Store licensing and
attribution metadata where required. - Do not imply that a track is
licensed for every social platform unless that is established. - Support
mute. - Define volume and fade behavior. - Keep audio duration aligned
with the video. - Handle encoding failure without corrupting the visual
render. - Do not use copyrighted commercial music without the necessary
rights.

The initial release may use silent videos or a small approved set of
properly licensed tracks. This decision must be recorded before
implementation.

------------------------------------------------------------------------

## 13. Native export interface

Define a shared TypeScript-facing interface. The exact types should
align with the existing integration conventions.

Illustrative contract:

``` ts
export type VideoExportProfile = {
  width: number;
  height: number;
  fps: 30 | 60;
  format: "mp4";
  quality: "standard" | "high";
};

export type VideoExportRequest = {
  projectId: string;
  renderPlan: VideoRenderPlan;
  profile: VideoExportProfile;
};

export type VideoExportProgress = {
  jobId: string;
  stage:
    | "preparing"
    | "rendering"
    | "encoding"
    | "finalizing";
  progress?: number;
};

export type VideoExportResult = {
  jobId: string;
  fileUri: string;
  width: number;
  height: number;
  durationMs: number;
  fileSizeBytes: number;
};

export interface VideoExporter {
  start(
    request: VideoExportRequest
  ): Promise<{ jobId: string }>;

  cancel(jobId: string): Promise<void>;

  getStatus(
    jobId: string
  ): Promise<VideoExportProgress | VideoExportResult>;
}
```

This is a contract illustration, not a final implementation. Refine it
to support event subscriptions, lifecycle recovery, typed errors and the
native module conventions selected in Phase 0.

### Interface requirements

-   No platform-specific types leak into shared UI.
-   Job IDs remain stable for the lifetime of an export.
-   Progress updates are throttled.
-   Cancellation is explicit.
-   Errors use stable codes.
-   Completed output is validated before returning success.
-   The native module releases resources after completion or
    cancellation.
-   App restart behavior is documented. If background export is not
    supported, the UI must explain what happens when the app is closed.

------------------------------------------------------------------------

## 14. Export UX and lifecycle

### 14.1 Export screen states

Implement: - Ready to export. - Preparing. - Rendering. - Encoding. -
Finalizing. - Completed. - Failed. - Cancelled. - Recoverable
interrupted state where supported.

Progress should be meaningful. If exact encoder progress is unavailable,
show stage-based progress rather than inventing a precise percentage.

### 14.2 Cancellation

-   Provide a clear cancel action.
-   Ask for confirmation only when cancellation could discard meaningful
    work.
-   Stop native work safely.
-   Remove partial output files.
-   Preserve the creation project and customizations.
-   Return to a recoverable editor state.

### 14.3 Completion

After a successful export: - Validate that the file exists and is
playable. - Show a video preview. - Show the output resolution and
duration. - Offer Save to device. - Offer native Share. - Offer return
to editing. - Keep a local export record if export history is part of
the existing app scope.

Do not mark the export successful before the encoder has finalized and
the output has passed validation.

### 14.4 Save and share

-   Use the platform's supported media-library APIs.
-   Request permissions only when required.
-   Preserve correct file extension and MIME/content type.
-   Share the actual video file through the native share sheet.
-   Handle user dismissal without reporting an error.
-   Handle permission denial and storage errors.
-   Clean up temporary copies after the sharing lifecycle permits it.

------------------------------------------------------------------------

## 15. Reliability, privacy and security

### 15.1 Reliability

Handle: - Missing route data. - Invalid route geometry. - Unsupported
map style. - Missing assets or fonts. - Invalid template
configuration. - Unsupported output profile. - Renderer initialization
failure. - Encoder unavailable. - Encoding failure. - Insufficient
storage. - App backgrounding. - App termination during export. -
Cancellation during frame rendering. - Cancellation during encoding. -
Save permission denial. - Share-sheet failure.

The user must not lose the underlying creation project because an export
failed.

### 15.2 Privacy

-   Keep workout and route data local by default.
-   Do not upload routes for rendering unless a separately approved
    feature explicitly requires it.
-   If a remote map service is used, review what location/bounds data is
    transmitted and disclose it appropriately.
-   Do not log route coordinates, raw workout data or generated media
    contents.
-   Do not include personal route data in crash reports.
-   Remove temporary render assets when no longer needed.
-   Document whether generated videos contain embedded location or
    workout metadata.
-   Make sharing an explicit user action.

### 15.3 Exported metadata

Review the final MP4 metadata: - Avoid embedding unnecessary precise
location information. - Avoid unintended device identifiers. - Include
only metadata required for playback and compatibility. - Verify
orientation and duration. - Document any retained metadata that is
needed by the product.

------------------------------------------------------------------------

## 16. Testing strategy

### 16.1 Shared unit tests

-   Video template validation.
-   Scene ordering and duration calculations.
-   Timeline bounds.
-   Animation interpolation.
-   Route progress calculation.
-   Route simplification.
-   Route projection and viewport fitting.
-   Missing-metric behavior.
-   Template compatibility.
-   Output profile validation.
-   Export state transitions.
-   Cancellation state transitions.
-   File naming and cleanup rules.

### 16.2 Rendering tests

Use deterministic fixtures and approved visual baselines.

Test: - Each initial template. - Every supported aspect ratio. - First
and final frame. - Scene transitions. - Route start, middle and
finish. - Missing route. - Invalid route. - Missing optional metrics. -
Long metric values. - Different unit preferences. - Small and large
screen previews. - Output at full resolution.

Use visual regression testing where practical. Keep expected outputs
free of real personal workout and route data.

### 16.3 Native tests

**iOS** - Native module initialization. - Renderer and encoder
availability. - Export start and progress. - Cancellation. - App
background/foreground behavior. - Low storage. - Media-library save. -
Share sheet. - Resource cleanup. - Output file validation.

**Android** - Native module initialization. - Renderer and encoder
availability. - Export start and progress. - Cancellation. - App
background/foreground behavior. - Low storage. - Media-library save. -
Share intent. - Resource cleanup. - Output file validation.

### 16.4 End-to-end device tests

On physical iOS and Android devices:

1.  Select a real imported workout.
2.  Select an animated template.
3.  Customize map and visual settings.
4.  Preview the animation.
5.  Export a vertical 1080p video.
6.  Validate playback and duration.
7.  Save to the device.
8.  Share through the native share sheet.
9.  Reopen the app and confirm the project remains available.
10. Repeat with missing route data.
11. Repeat with incomplete workout metrics.
12. Cancel an export and verify cleanup.
13. Simulate a failed export and verify project recovery.

Record device model, OS version, app build, template version, output
profile, duration, file size, export time and result. Do not include
personal route coordinates in test reports.

------------------------------------------------------------------------

## 17. Performance and quality validation

Measure on physical devices.

### Metrics to capture

-   Preview preparation time.
-   Preview playback smoothness.
-   Render time.
-   Encode time.
-   Total export time.
-   Peak memory usage.
-   CPU and GPU load where measurable.
-   Output file size.
-   Battery and thermal behavior during repeated exports.
-   Cancellation response time.
-   Failure rate across repeated runs.

### Device matrix

Include: - A supported lower-tier Android device. - A representative
mid-range Android device. - A supported recent iPhone. - Additional
devices for the actual minimum OS versions where available.

Do not define success only on flagship devices.

### Quality checks

-   No visible route jumps caused by interpolation errors.
-   No marker drift from the route.
-   No clipped text or markers.
-   No unexpected frame flicker.
-   No missing fonts or assets.
-   No audio/video duration mismatch if audio is enabled.
-   Correct orientation and aspect ratio.
-   Stable playback in the system gallery and common share targets.
-   Acceptable thermal and memory behavior for repeated exports.

Define performance targets after the first device benchmark. Document
the results and any hardware-specific fallback behavior.

------------------------------------------------------------------------

## 18. Implementation sequence

Follow this order to reduce risk.

### Step 1 --- Technical proof of concept

-   Confirm the selected native rendering and encoding approach.
-   Build one simple animated scene.
-   Export a short MP4 on iOS and Android.
-   Validate playback, save and share.
-   Measure performance and memory.
-   Record dependency versions and limitations.

Do not build the complete editor before this proof succeeds on both
platforms.

### Step 2 --- Shared video contracts

-   Add video template types.
-   Add scene and timeline definitions.
-   Add animation configuration.
-   Add export job model.
-   Add validation and compatibility rules.
-   Add deterministic test fixtures.

### Step 3 --- Route rendering foundation

-   Validate route geometry.
-   Implement route simplification.
-   Implement viewport fitting and projection.
-   Render a static route map at output dimensions.
-   Add route draw progression.
-   Add start/finish and moving markers.
-   Validate edge cases and attribution.

### Step 4 --- Scene and animation engine

-   Implement deterministic timeline evaluation.
-   Implement shared animation interpolation.
-   Implement scene transitions.
-   Reuse visual assets and typography rules.
-   Add first-frame and final-frame tests.

### Step 5 --- Initial templates

-   Implement Cinematic Route.
-   Implement Map Story.
-   Implement Stats Focus.
-   Implement Minimal Motion.
-   Add activity-specific compatibility and missing-data behavior.

### Step 6 --- Editor and preview

-   Add template selection.
-   Add map, content, style and motion controls.
-   Add playback controls.
-   Add timeline/scene overview.
-   Persist editor configuration.
-   Validate preview/export consistency.

### Step 7 --- Native export pipeline

-   Implement iOS adapter.
-   Implement Android adapter.
-   Add progress and cancellation.
-   Add file validation and cleanup.
-   Add media-library save and share.

### Step 8 --- Quality and device validation

-   Run automated tests.
-   Run real-device tests.
-   Profile performance.
-   Fix rendering and encoder differences.
-   Confirm static export regression suite remains green.

### Step 9 --- Release integration

-   Update user-facing help and privacy documentation.
-   Update supported device/output profile matrix.
-   Update known limitations.
-   Prepare release notes for animated video.
-   Keep video capability behind a feature flag until the release gate
    is met.

------------------------------------------------------------------------

## 19. Acceptance criteria

Phase 9 is complete when all applicable criteria are satisfied:

-   [ ] Video template definitions are versioned and validated.
-   [ ] Shared scene and timeline models are implemented.
-   [ ] Animation calculations are deterministic.
-   [ ] Route validation and render-specific processing are implemented.
-   [ ] Route map can be rendered at the selected output dimensions.
-   [ ] Route progression, start/finish markers and moving marker remain
    synchronized.
-   [ ] Route-dependent templates handle missing route data correctly.
-   [ ] Initial curated video templates are implemented.
-   [ ] Editor controls update the preview correctly.
-   [ ] Creation projects preserve video customizations.
-   [ ] Preview and export use the same scene and animation definitions.
-   [ ] MP4 export works on supported iOS devices.
-   [ ] MP4 export works on supported Android devices.
-   [ ] Output presets have been validated on real devices.
-   [ ] Export progress and cancellation work.
-   [ ] Failed or cancelled exports clean up partial files.
-   [ ] Exported files are validated before success is shown.
-   [ ] Save to device works on both platforms.
-   [ ] Native share flow works on both platforms.
-   [ ] Privacy review covers route and map-service behavior.
-   [ ] No route coordinates or raw workout records are exposed in logs.
-   [ ] Performance and thermal behavior are measured on physical
    devices.
-   [ ] Static image export regression tests continue to pass.
-   [ ] Video capability can be disabled independently if a
    release-blocking issue appears.

------------------------------------------------------------------------

## 20. Completion checklist and handoff

At the end of Phase 9, hand off:

1.  Approved video rendering and encoding architecture.
2.  Native video-export interface and platform implementations.
3.  Versioned video template and scene contracts.
4.  Route processing and animation implementation.
5.  Initial animated template catalogue.
6.  Editor and preview workflow.
7.  MP4 export, save and share workflow.
8.  Automated test suite and visual regression evidence.
9.  Physical-device performance report.
10. Privacy and map-source review.
11. Supported device and output-profile matrix.
12. Known limitations and release notes.
13. Feature-flag and rollback procedure.

The completion review must confirm that static image export remains
stable and that animated video is reliable on both platforms.

------------------------------------------------------------------------

## 21. Handoff to Phase 10

Phase 10 covers optional integrations and growth.

Potential work includes: - Strava integration, subject to API
eligibility, approval and current terms. - More activity types and
template packs. - Additional output formats and export presets. -
Premium templates or paid features. - Cloud backup or account-based
synchronization if validated by product needs. - Further product
analytics and growth features with privacy review.

Before adding Strava, review current API terms, approval requirements,
branding and attribution obligations, rate limits, data restrictions and
deletion requirements. Do not assume approval is guaranteed.

Phase 10 must preserve the local-first product foundation unless a
separately justified product decision changes it.

------------------------------------------------------------------------

## 22. Final phase boundary

Phase 9 adds animated video creation to KUUVA.

**Included:** animated templates, route-map animation, scene
composition, preview, native rendering and encoding, MP4 export, save
and share.

**Not included:** live workout tracking, full professional video
editing, cloud rendering, social networking, unapproved music
catalogues, Strava or subscription systems.

**Definition of done:** KUUVA can turn a completed workout into a
polished animated video on both iOS and Android without compromising the
existing static image workflow, data integrity or user privacy.

------------------------------------------------------------------------

**End of KUUVA Phase 9 implementation plan**
