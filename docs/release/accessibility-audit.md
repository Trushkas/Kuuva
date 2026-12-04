# Accessibility audit

Status: initial review; device assistive-technology pass pending.

## Code review findings

- Shared primary and secondary buttons expose button semantics.
- Editor metric and accent controls expose button semantics.
- The activity-label control exposes switch semantics and checked state.
- Search input and story title input have accessibility labels.
- Several decorative icons are wrapped in views with labels; these should be
  checked with VoiceOver/TalkBack to ensure they do not interrupt reading.
- Loading, error and export progress states need manual announcement testing.

## Required manual passes

- VoiceOver on the supported iPhone.
- TalkBack on the supported Android device.
- Increased text size and display scaling.
- Contrast and touch-target review.
- Focus order through onboarding, workout detail, editor and export.
