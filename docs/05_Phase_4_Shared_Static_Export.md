# KUUVA --- Phase 4: Shared Static Export

**Document type:** Phase implementation guide\
**Product:** KUUVA\
**Phase:** 4 of 10\
**Status:** Ready for implementation\
**Platforms:** iOS and Android\
**Primary outcome:** Reliable, high-quality static image rendering,
saving to the device and sharing through the native share sheet.

------------------------------------------------------------------------

## 1. Phase objective

Turn the static preview foundation from Phase 3 into a dependable image
export workflow.

A user must be able to select a workout, choose a compatible template,
customize it, generate an image at the intended output dimensions, save
it to the device and share it through the platform's native share sheet.

At the end of Phase 4:

-   KUUVA renders static templates at explicit output dimensions.
-   The exported image uses the same template definition, workout data
    and customization as the editor preview.
-   The output is not merely a screenshot of the small on-screen
    preview.
-   Users can save the image to the device media library with
    appropriate permission handling.
-   Users can share the generated file through the native share sheet.
-   Export progress, success, cancellation and failure states are
    handled.
-   Temporary files are managed safely.
-   The workflow works on iOS and Android.

**Phase 4 completes the shared static-image creation workflow. Animated
video remains out of scope.**

## 2. Product principles

-   Creator-first: export is a core product action, not a secondary
    utility.
-   Beautiful by default: output should look polished without manual
    design work.
-   Preview/export consistency: what the user sees in the editor should
    match the saved image.
-   Correct dimensions: output dimensions must be explicit and
    independent of device screen size.
-   Reliable file handling: never report success until the platform
    confirms the save/share operation.
-   Privacy-conscious: keep workout data and generated files local
    unless the user explicitly shares them.
-   Cross-platform consistency: the user-facing workflow should be
    consistent while native permission and share behavior remains
    platform-specific.

## 3. Scope

### 3.1 Included

-   Production static rendering pipeline.
-   Render input validation.
-   Explicit canvas dimensions and aspect ratio presets.
-   PNG and/or JPEG output support.
-   High-resolution rendering independent of preview size.
-   Preview/export visual consistency.
-   Save-to-device media library flow.
-   Native share sheet integration.
-   Export progress and cancellation where supported.
-   Export success and failure states.
-   File naming and temporary-file lifecycle.
-   Basic local export history/record metadata if already supported by
    the app's local persistence approach.
-   Unit, rendering, integration and device tests.
-   iOS and Android validation.

### 3.2 Excluded

-   Animated video templates.
-   Video timeline or frame rendering.
-   FFmpeg or video encoding.
-   GIF export.
-   Route animation or animated GPS map rendering.
-   Cloud upload or server-side rendering.
-   Social network APIs or direct publishing integrations.
-   Premium export entitlements.
-   Full creation-project cloud backup.

## 4. Dependencies and prerequisites

Before starting:

-   Phase 0 project setup is complete.
-   Phase 1 shared app foundation is in place.
-   Phase 2 normalized workout model and formatters are complete.
-   Phase 3 template catalogue, compatibility rules, creation project
    model and render-model contract are complete.
-   A shared static preview works on both platforms.
-   The selected graphics rendering library and its compatibility with
    the current React Native/Expo setup have been validated.

The master blueprint proposes React Native Skia for high-quality static
graphics. Confirm the exact library version and native build
compatibility in the project before implementation. Do not assume a
package works merely because it runs in a browser or Expo Go.

## 5. End-to-end user flow

1.  User selects a workout.
2.  User chooses a compatible template.
3.  User customizes the composition in the editor.
4.  User taps **Export**.
5.  KUUVA validates the project and export settings.
6.  KUUVA builds the render model using the workout, template and
    customization.
7.  Renderer generates the image at the requested output dimensions.
8.  User chooses Save or Share.
9.  For Save, KUUVA requests media-library permission when needed and
    writes the image.
10. For Share, KUUVA opens the native share sheet with the generated
    file.
11. KUUVA displays the result or an actionable error.

Do not force a media-library permission request before the user chooses
Save. Sharing a temporary file should not require photo-library write
permission unless the chosen platform API specifically requires it.

## 6. Export architecture

### 6.1 Separation of responsibilities

Keep the export pipeline separated into these responsibilities:

1.  **Project resolver:** loads the selected workout, template and
    customization.
2.  **Compatibility validator:** confirms the template is still
    compatible with the workout.
3.  **Render-model builder:** creates the render-ready model from the
    shared Phase 3 contract.
4.  **Image renderer:** produces image bytes or a file at the requested
    dimensions.
5.  **File manager:** writes, names, tracks and cleans temporary output
    files.
6.  **Media-library adapter:** saves the image to the device's
    photo/media library.
7.  **Share adapter:** invokes the platform's native share sheet.
8.  **Export coordinator:** orchestrates the workflow and exposes state
    to the UI.

UI components must not call the graphics library, filesystem APIs or
native media APIs directly.

### 6.2 Suggested contracts

Adapt the names to the established project conventions.

``` ts
export type ImageFormat = 'png' | 'jpeg';

export interface ImageExportSettings {
  width: number;
  height: number;
  format: ImageFormat;
  quality?: number; // Used for JPEG only, normalized to 0..1.
}

export interface RenderImageInput {
  renderModel: RenderedTemplateModel;
  settings: ImageExportSettings;
}

export interface RenderedImageFile {
  uri: string;
  fileName: string;
  mimeType: 'image/png' | 'image/jpeg';
  width: number;
  height: number;
  fileSizeBytes?: number;
}

export interface ImageRenderer {
  render(input: RenderImageInput): Promise<RenderedImageFile>;
}

export interface MediaLibraryAdapter {
  requestWritePermission(): Promise<PermissionResult>;
  saveImage(file: RenderedImageFile): Promise<SaveResult>;
}

export interface ShareAdapter {
  shareFile(file: RenderedImageFile): Promise<ShareResult>;
}
```

Use typed result states for success, denial, cancellation and failure.
Avoid returning ambiguous booleans where the UI needs to distinguish
different outcomes.

### 6.3 Export state

Expose a predictable state machine, for example:

``` ts
export type ExportStatus =
  | 'idle'
  | 'validating'
  | 'rendering'
  | 'ready'
  | 'saving'
  | 'sharing'
  | 'completed'
  | 'cancelled'
  | 'failed';
```

The state should also carry the current operation, progress when
available, the output file reference when ready, and a safe error
code/message when failed.

Do not invent progress percentages if the renderer or native operation
cannot report meaningful progress. Use an indeterminate progress
indicator where necessary.

## 7. Output presets and dimensions

Define export presets centrally. Do not scatter hard-coded dimensions
across buttons or screens.

Recommended initial presets:

  Preset              Aspect ratio   Suggested output dimensions Typical use
  ----------------- -------------- ----------------------------- -----------------------------------------
  Social portrait              4:5                   1080 × 1350 Feed-style posts
  Story                       9:16                   1080 × 1920 Full-screen stories and reels cover art
  Square                       1:1                   1080 × 1080 Square posts

These are initial product presets. Validate template support and
platform requirements before release. A template may support only a
subset of presets.

Requirements:

-   Keep logical template layout dimensions separate from final pixel
    dimensions.
-   Scale all elements consistently.
-   Preserve aspect ratio.
-   Never stretch a composition to fit an incompatible output shape.
-   Crop only when the template explicitly defines crop behavior.
-   Ensure text remains legible at final output size.
-   Avoid simply capturing the on-screen preview, which would produce
    device-dependent low-resolution output.

If a template has a fixed aspect ratio, only offer matching presets
unless an intentional layout adaptation is implemented and tested.

## 8. Image format and quality

Support at least one production-quality image format. PNG is appropriate
for crisp text and graphic-heavy compositions. JPEG may be offered where
smaller files or photographic backgrounds make it useful.

Requirements:

-   PNG output must preserve transparency only when the template
    explicitly needs it.
-   JPEG quality must be configurable internally and validated visually.
-   Use a clear MIME type and file extension.
-   Verify the generated file is non-empty and can be decoded.
-   Verify actual output dimensions after rendering.
-   Do not label a JPEG file as PNG or vice versa.
-   Do not promise a particular file size. It depends on image content
    and encoding.

A simple initial product decision is to make PNG the default and add
JPEG only if there is a clear quality or storage benefit.

## 9. Renderer implementation

### 9.1 Rendering source of truth

The renderer must consume:

-   Normalized workout data.
-   Versioned template definition.
-   Creation customization.
-   Explicit output settings.

It must not read UI component state directly or query a data provider.

### 9.2 Shared render model

Reuse the Phase 3 `buildTemplateRenderModel` contract. If the render
model needs extension for output rendering, update the contract and
tests rather than creating a second, export-only interpretation of the
template.

### 9.3 Preview/export consistency

-   Use the same layout definitions and metric formatting.
-   Use the same font assets and font weights.
-   Use the same background, colors, spacing and element visibility
    rules.
-   Ensure missing optional metrics are handled identically.
-   Use deterministic rendering inputs.
-   Avoid using screen dimensions as rendering dimensions.
-   Compare preview and export with visual regression tests where
    practical.

The on-screen preview may be scaled for display. Its underlying
composition must match the high-resolution render.

### 9.4 Fonts and assets

-   Bundle required fonts and visual assets locally for predictable
    rendering.
-   Confirm font licensing and redistribution rights.
-   Avoid runtime dependence on remote assets for a successful export.
-   Handle missing or invalid asset references with a controlled error.
-   Test font loading before starting a render.
-   Ensure output is not generated before required assets are ready.

### 9.5 Memory and performance

-   Avoid unnecessarily holding multiple full-resolution bitmap copies
    in memory.
-   Release renderer resources after completion or failure.
-   Avoid blocking the UI thread with expensive work.
-   Test the largest supported output preset on lower-memory target
    devices.
-   Handle app backgrounding and interruption safely.
-   Keep temporary files bounded and clean them up according to the
    lifecycle policy.

## 10. Save to device

### 10.1 Permission behavior

Request media-library write permission only when the user selects Save
and only when required by the platform/API.

Handle:

-   Permission not yet requested.
-   Permission granted.
-   Permission denied.
-   Permission restricted or unavailable.
-   Permission later revoked.
-   Save operation failed.

Explain why permission is needed in clear, user-facing language. Do not
imply that KUUVA needs broad access to the user's entire photo library
if it only needs to add a generated image.

### 10.2 Save flow

1.  Confirm the rendered file exists and is valid.
2.  Check or request the required permission.
3.  Save the image to the appropriate media library.
4.  Wait for the native operation to complete.
5.  Confirm success.
6.  Display a clear saved confirmation.

Do not show "Saved" before the native save operation reports success.

### 10.3 Failure behavior

Provide actionable errors for:

-   Permission denied.
-   Storage unavailable or insufficient space.
-   Invalid output file.
-   Media-library API failure.
-   Unsupported format.
-   Unknown native error.

Offer retry where appropriate. Preserve the creation project and
customization after an export failure.

## 11. Native sharing

Use the platform's native share sheet through a maintained compatible
library or a small native adapter.

Requirements:

-   Share the generated file URI, not an invalid temporary reference.
-   Supply the correct MIME type.
-   Use a meaningful file name.
-   Ensure the receiving app can access the file through the platform's
    supported URI/file-sharing mechanism.
-   Keep the file alive for as long as the share operation requires.
-   Distinguish user dismissal/cancellation from a technical failure
    where the platform allows it.
-   Do not claim that content was posted or sent to a destination app.
    Opening a share sheet does not prove that the user completed
    sharing.

Sharing must not require KUUVA to connect to Instagram, WhatsApp or
other social APIs.

## 12. File naming and lifecycle

### 12.1 File naming

Use deterministic, filesystem-safe names. Example pattern:

`kuuva_<activity>_<yyyyMMdd_HHmm>_<projectId>.<extension>`

Requirements:

-   Sanitize activity and project values.
-   Avoid personal names or unnecessary sensitive details in filenames.
-   Avoid overwriting a prior export unintentionally.
-   Use the correct extension.
-   Keep names reasonably short.

### 12.2 Temporary files

Define a clear lifecycle:

-   Render output is initially written to an app-controlled
    temporary/cache location.
-   Save flow copies or moves the output through the supported
    media-library API.
-   Share flow retains the temporary file until the share operation no
    longer needs it.
-   Failed or cancelled renders clean up partial files.
-   Old temporary files are cleaned up safely.
-   Do not delete a file that is still being shared or used by an active
    operation.

### 12.3 Export record

If local persistence is already available, store lightweight export
metadata:

``` ts
export interface ExportRecord {
  id: string;
  projectId: string;
  outputType: 'image';
  format: ImageFormat;
  width: number;
  height: number;
  fileName: string;
  createdAt: string;
  status: 'saved' | 'shared' | 'rendered';
  fileUri?: string | null;
}
```

Do not assume a temporary file URI remains valid indefinitely. A record
may outlive the cached file. Treat file availability as something that
must be checked before reopening or sharing an old export.

Do not introduce a new database solely for export history if it has not
been selected. Keep the export record optional and document the
persistence decision.

## 13. Export UI

### 13.1 Export settings

Keep the initial settings concise:

-   Aspect ratio/preset, limited to options supported by the selected
    template.
-   Image format if more than one format is enabled.
-   Quality only if there is a meaningful user-facing choice.

Do not expose technical options that add complexity without a visible
benefit.

### 13.2 Export progress

Show the current operation:

-   Preparing.
-   Rendering.
-   Saving.
-   Opening share sheet.

Use an indeterminate progress state when accurate percentage progress is
unavailable.

Allow cancellation only when the underlying operation can safely be
cancelled. If cancellation is not supported during a native save/share
operation, do not display a fake cancel control.

### 13.3 Completion state

After a successful save:

-   Show a clear saved confirmation.
-   Provide a way back to editing or to the workout.
-   Avoid claiming the image was shared.

After the share sheet is opened:

-   Return to the editor or show a neutral completion state.
-   Do not assume the user selected a destination or completed a
    send/post action.

### 13.4 Error state

-   Explain what failed in plain language.
-   Provide Retry when safe.
-   Preserve the project and customization.
-   Do not discard a successfully rendered file if the subsequent save
    operation failed and the file remains usable.
-   Provide a route back to the editor.

## 14. Suggested file structure

Adapt to the actual repository and Phase 0/1 conventions.

``` text
src/
├── rendering/
│   ├── models/
│   ├── build-template-render-model.ts
│   ├── image/
│   │   ├── image-renderer.ts
│   │   └── skia-image-renderer.ts
│   └── assets/
│
├── integrations/
│   └── sharing/
│       ├── media-library-adapter.ts
│       ├── share-adapter.ts
│       └── platform/
│
├── features/
│   └── export/
│       ├── components/
│       │   ├── export-settings.tsx
│       │   ├── export-progress.tsx
│       │   └── export-result.tsx
│       ├── hooks/
│       │   └── use-image-export.ts
│       ├── services/
│       │   └── export-coordinator.ts
│       └── screens/
│           └── export-screen.tsx
│
├── data/
│   └── repositories/
│       └── export-record-repository.ts
│
└── domain/
    └── models/
        └── export-record.ts
```

Native implementation files may be needed under `ios/` and `android/`
depending on the selected libraries. Keep platform-specific code behind
shared TypeScript contracts.

## 15. Implementation sequence

### Task 1 --- Validate the rendering technology

-   Review the selected React Native Skia version and native
    compatibility.
-   Confirm it builds on both iOS and Android.
-   Verify bundled fonts and image assets can be loaded.
-   Render a simple test composition at an explicit size.
-   Measure memory use and render duration on representative devices.

**Deliverable:** documented renderer decision and a cross-platform
technical proof.

### Task 2 --- Finalize export contracts

-   Define image formats and settings.
-   Define output presets.
-   Define renderer input/output types.
-   Define typed permission, save and share results.
-   Define export status and error codes.

**Deliverable:** stable export interfaces.

### Task 3 --- Implement high-resolution renderer

-   Connect Phase 3 render model to the graphics renderer.
-   Render at explicit output dimensions.
-   Reuse bundled fonts and assets.
-   Validate output MIME type and dimensions.
-   Handle render failures and resource cleanup.

**Deliverable:** valid image files produced from template projects.

### Task 4 --- Verify preview/export parity

-   Render the same fixture through the editor preview and export
    pipeline.
-   Compare layout, text, colors, fonts and missing-metric behavior.
-   Add visual regression or image comparison tests where practical.
-   Fix differences in the shared render model rather than adding
    export-only layout logic.

**Deliverable:** consistent preview and output.

### Task 5 --- Implement file management

-   Generate safe filenames.
-   Write output to a controlled temporary location.
-   Verify file existence and readability.
-   Clean partial and abandoned files.
-   Keep files alive while share operations need them.

**Deliverable:** reliable output-file lifecycle.

### Task 6 --- Implement Save to device

-   Add platform media-library adapter.
-   Request permission only after Save is selected.
-   Handle denial and revocation.
-   Confirm native save success before displaying confirmation.
-   Test on real devices.

**Deliverable:** working save flow on iOS and Android.

### Task 7 --- Implement native sharing

-   Add the shared share adapter.
-   Pass the correct file URI and MIME type.
-   Handle share-sheet dismissal and errors.
-   Validate receiving-app access on both platforms.

**Deliverable:** working native share flow.

### Task 8 --- Build export UI

-   Add concise export settings.
-   Add progress state.
-   Add success and error states.
-   Preserve editor project state after failure.
-   Connect the editor's Export action to the coordinator.

**Deliverable:** complete static export user journey.

### Task 9 --- Test and validate

-   Run typecheck, lint and all tests.
-   Build and launch both platforms.
-   Test permissions, save, share, cancellation and errors.
-   Test output dimensions and file integrity.
-   Test lower-memory devices and app backgrounding.

**Deliverable:** Phase 4 acceptance evidence.

### Task 10 --- Document and hand off

-   Document renderer configuration.
-   Document output presets and format decisions.
-   Document permission behavior.
-   Document file lifecycle and cleanup.
-   Document known limitations and device validation.

**Deliverable:** Phase 4 handoff notes.

## 16. Testing plan

### 16.1 Renderer tests

-   Renders a valid template project.
-   Output dimensions exactly match requested dimensions.
-   Output MIME type matches the selected format.
-   File is non-empty and decodable.
-   Missing optional metrics are omitted.
-   Font and asset loading failures are handled.
-   Repeated renders with identical inputs are visually deterministic
    within expected platform tolerances.
-   Renderer resources are released after success and failure.

### 16.2 Export coordinator tests

-   Invalid project fails before rendering.
-   Incompatible template fails safely.
-   Successful render transitions to ready.
-   Save operation transitions through saving to completed.
-   Share operation passes the correct file.
-   Permission denial is represented distinctly.
-   Cancellation is represented distinctly where supported.
-   Save failure preserves the rendered file if it remains valid.
-   Retry does not create uncontrolled duplicate files.

### 16.3 File tests

-   Filename is sanitized.
-   Extension matches MIME type.
-   Temporary output exists during the operation.
-   Partial files are cleaned after failure.
-   Active share file is not deleted prematurely.
-   Stale temporary files are eligible for cleanup.

### 16.4 Device tests

On real iOS and Android devices:

-   Render portrait, story and square presets where supported.
-   Save with permission already granted.
-   Save after a first-time permission request.
-   Deny permission and verify helpful recovery.
-   Revoke permission and retry.
-   Open share sheet and verify the receiving app can access the file.
-   Dismiss share sheet.
-   Test low storage or simulated file-write failure where feasible.
-   Background the app during rendering and verify safe recovery.
-   Confirm exported image quality and text legibility.

Simulators/emulators are useful for UI and many integration tests, but
do not treat them as sufficient proof of media-library and share
behavior.

## 17. Acceptance criteria

-   [ ] Renderer consumes the Phase 3 render model.
-   [ ] Output dimensions are explicit and independent of device preview
    size.
-   [ ] Supported aspect-ratio presets are centrally defined.
-   [ ] PNG and/or JPEG output is valid and correctly labeled.
-   [ ] Preview and export use the same layout and formatting rules.
-   [ ] Missing metrics are handled consistently.
-   [ ] Generated files are verified before use.
-   [ ] File names are safe and do not expose unnecessary personal
    details.
-   [ ] Save permission is requested only when needed.
-   [ ] Save confirmation appears only after native success.
-   [ ] Native share sheet receives a valid file URI and MIME type.
-   [ ] Share dismissal is not misreported as a completed post/send.
-   [ ] Progress, cancellation where supported, success and error states
    exist.
-   [ ] Export failures do not lose editor customization.
-   [ ] Temporary files are cleaned safely.
-   [ ] Unit, rendering and workflow tests pass.
-   [ ] TypeScript strict checks and lint pass.
-   [ ] iOS and Android builds remain healthy.
-   [ ] Real-device save and share validation is completed.
-   [ ] No video encoding or animated export is introduced.

## 18. Risks and decisions

  -----------------------------------------------------------------------
  Risk                                Mitigation
  ----------------------------------- -----------------------------------
  Renderer incompatibility with       Prove the selected library on both
  native build setup                  platforms before building the full
                                      pipeline

  Preview and export drift            Reuse the same render model, assets
                                      and formatting logic

  High memory use at large dimensions Benchmark on lower-memory devices
                                      and release render resources

  Permission prompts appear too early Request media write permission only
                                      after an explicit Save action

  Share target cannot read temporary  Use the platform-supported
  file                                file-sharing URI mechanism and
                                      retain files for the required
                                      lifecycle

  Temporary files accumulate          Define cleanup policy and test
                                      interrupted operations

  Export UI claims success too early  Wait for the native operation
                                      result before showing success
  -----------------------------------------------------------------------

## 19. Phase 4 completion handoff

Before starting Phase 5, provide:

1.  Final renderer and export contracts.
2.  Validated renderer/library versions and native compatibility notes.
3.  Supported output presets and format decisions.
4.  Preview/export parity evidence.
5.  Save-to-device implementation and permission behavior.
6.  Native share implementation and device test results.
7.  File naming and cleanup policy.
8.  Export state and error handling documentation.
9.  iOS and Android build status.
10. Known limitations and deferred items.

## 20. Phase 5 preview

The next phase is **iOS Native Integration**.

It will introduce:

-   Native Swift HealthKit adapter.
-   HealthKit availability and permission handling.
-   Workout queries and supported metric reads.
-   Optional route access where permitted and available.
-   Mapping from HealthKit records into the shared `Workout` model.
-   Integration with the shared repository and workout library.
-   iOS-specific tests and real-device validation.

Android Health Connect integration remains a separate Phase 6 task. Keep
the shared application and Android build healthy while iOS native
integration is developed.

------------------------------------------------------------------------

**End of Phase 4 implementation guide**
