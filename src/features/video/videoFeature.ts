/** Kill switch for video until the native MP4 proof-of-concept passes. */
export const VIDEO_STORY_FEATURE_ENABLED = false;

export function isVideoStoryAvailable() {
  return VIDEO_STORY_FEATURE_ENABLED;
}
