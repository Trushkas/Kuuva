# KUUVA — Phase 13: Video-story productization

**Focus:** Turn the Phase 9 shared animation contracts into the storyboard's
animated editor and reliable native export workflow.

## Objective

Complete the video-story journey: choose an animated template, preview and
customize motion, render an MP4, save/share it, and recover safely from
failure. Static image export remains a regression gate.

## Scope

- Curated cinematic, stats, minimal and map-story template definitions.
- Shared scene/timeline preview using the Phase 9 deterministic engine.
- Video editor controls for template, text, data, map, style, music policy
  and speed, limited to supported options.
- Native iOS and Android MP4 exporters behind a shared interface.
- 9:16, 4:5 and 1:1 1080p profiles at validated frame rates.
- Progress, cancellation, partial-file cleanup and retry.
- Video preview, save and native share flows.
- Physical-device performance, memory, thermal and playback validation.
- Feature flag and rollback path so video can be disabled independently.

## Explicitly deferred

- User-uploaded music catalogue, GIF, 4K/60fps and cloud rendering.

## Acceptance criteria

- [ ] Preview and export share scene/timeline definitions.
- [ ] Route templates are unavailable without route data.
- [ ] MP4 export works on one supported iPhone and Android device.
- [ ] Save/share/cancel/failure preserve the creation project.
- [ ] Output dimensions, orientation and duration are validated.
- [ ] Static image export remains green across regression tests.

## Storyboard-derived video flow

The flow poster defines screens 08 and 10–13. The detailed references are
`KUUVA Morning Run Customizer.png`, `Cinematic Morning Run Story Editor.png`,
`KUUVA Morning Run Export Screen.png` and `KUUVA Export Journey UI.png`.

### 08: Add media / workout context

- Show the selected workout and any permitted media source.
- Separate video, photo and stock/background choices if those inputs are
  actually supported; unsupported tabs must not be shown as functional.
- Show duration/trim only for a real source video. Workout stories may use a
  generated background without pretending there is source footage.
- Preserve the workout and project when the user skips media.

### 09: Animated template selection

- Preview cards: Cinematic, Stats Focus, Minimal, Dynamic, Map Story and Clean
  are storyboard examples, not a requirement to ship all six immediately.
- Each card displays a still preview, route requirement, supported metrics,
  duration and whether it is static or animated.
- Filter by category and hide route templates when route data is absent.
- Selected state must be obvious to VoiceOver/TalkBack and not rely on color
  alone.

### 10–11: Editor and customize panels

The editor is a preview-first screen with a compact control rail:

- Preview: aspect-ratio-correct canvas, play/pause, restart, elapsed/total
  time, scrubber and fullscreen preview.
- Control groups: Template, Text, Data, Map, Style, Music and Speed.
- Template: switch only among compatible definitions and preserve compatible
  customization.
- Text: title override, visibility, typography preset and safe-length rules.
- Data: visible metric selection with missing-value handling.
- Map: style, route color, thickness, animation mode, start/finish markers and
  moving marker; disabled without route data.
- Style: constrained theme/accent/background choices defined by the template.
- Music: silent by default; no unlicensed catalogue.
- Speed: validated presets that modify timeline duration without desyncing
  route and count-up animations.
- Scene strip: scene thumbnails, duration labels and only template-approved
  reorder/trim actions.

### 12: Preview and export settings

- Preview must use the same scene/timeline model as final export.
- Output controls: MP4 first, 9:16/1:1/4:5 aspect, 1080p profiles, 30fps
  baseline and quality preset.
- Show a compact summary: duration, format, resolution, aspect, frame rate and
  estimated size only when the estimate is meaningful.
- Keep GIF, 4K and 60fps behind explicit capability flags until validated.

### 13: Progress and completion

- Progress stages: preparing, rendering, encoding and finalizing.
- Show stage text and coarse progress; never invent exact encoder progress.
- Explain that the app must remain open if background export is unsupported.
- Cancellation removes partial files and preserves the editor project.
- Completion shows playable preview, save-to-device, native share, more
  options and Done/return-to-editor actions.
- Share cancellation is neutral; save/share failures retain the rendered file.

### Native proof-of-concept gate

Before building the full editor, export one deterministic 10-second silent
1080p MP4 on one physical iPhone and one Android device. Record codec,
orientation, duration, file size, render time, memory, cancellation behavior
and gallery/share playback. If this gate fails, keep video behind a feature
flag and do not present the storyboard controls as shipped.
