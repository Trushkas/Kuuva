import test from 'node:test';
import assert from 'node:assert/strict';

import { animationProgress, sceneAtTime } from '@/src/rendering/animation/timeline';
import { validateVideoTimeline } from '@/src/domain/rules/videoValidation';
import { videoTemplateFixtures } from '@/src/data/fixtures/videoTemplates';
import { videoTemplateSchema, videoOutputProfileSchema } from '@/src/domain/models/video';
import { renderVideoExport } from '@/src/features/video/videoExportCoordinator';
import { createDraftStory, storyRecordSchema } from '@/src/domain/models/story';
import {
  projectRoute,
  routeProgress,
  simplifyRoute,
  validateRoute,
} from '@/src/rendering/route/routeGeometry';

test('timeline animation progress is deterministic and eased', () => {
  const animation = {
    type: 'count_up' as const,
    startMs: 100,
    durationMs: 900,
    easing: 'ease_out' as const,
    enabled: true,
  };
  assert.equal(animationProgress(animation, 100), 0);
  assert.equal(animationProgress(animation, 1000), 1);
  assert.ok(animationProgress(animation, 550) > 0.5);
});

test('scene timeline rejects overlap and gaps', () => {
  const scenes = [
    { id: 'intro', startMs: 0, durationMs: 1000, background: 'solid' as const, animations: [] },
    {
      id: 'summary',
      startMs: 1200,
      durationMs: 1000,
      background: 'solid' as const,
      animations: [],
    },
  ];
  assert.deepEqual(validateVideoTimeline(scenes, 2200), [
    { code: 'scene_gap', sceneId: 'summary' },
  ]);
  assert.equal(sceneAtTime(scenes, 1500)?.id, 'summary');
});

test('route processing filters invalid points, simplifies and projects stably', () => {
  const points = [
    { latitude: 10, longitude: 20 },
    { latitude: 10, longitude: 20 },
    { latitude: 10.001, longitude: 20.001 },
    { latitude: 200, longitude: 20 },
  ];
  assert.equal(validateRoute(points).length, 3);
  assert.equal(simplifyRoute(points, 0.0001).length, 2);
  const projected = projectRoute(points).map((point) => ({
    x: Number(point.x.toFixed(2)),
    y: Number(point.y.toFixed(2)),
  }));
  assert.deepEqual(projected, [
    { x: 0.08, y: 0.92 },
    { x: 0.08, y: 0.92 },
    { x: 0.92, y: 0.08 },
  ]);
});

test('route progress interpolates between normalized points', () => {
  const point = routeProgress(
    [
      { latitude: 0, longitude: 0 },
      { latitude: 0, longitude: 10 },
    ],
    0.25,
  );
  assert.deepEqual(point, { latitude: 0, longitude: 2.5 });
});

test('Phase 13 video templates validate and route templates declare their requirement', () => {
  const templates = videoTemplateFixtures.map((template) => videoTemplateSchema.parse(template));
  assert.equal(templates.length, 3);
  assert.equal(
    templates.find((template) => template.id === 'video-map-story')?.requiresRoute,
    true,
  );
  assert.equal(
    videoOutputProfileSchema.parse({
      width: 1080,
      height: 1920,
      fps: 30,
      format: 'mp4',
      quality: 'standard',
    }).fps,
    30,
  );
});

test('video export cancellation cleans partial output and preserves a neutral state', async () => {
  const controller = new AbortController();
  controller.abort();
  let cleaned = false;
  const states: string[] = [];
  const result = await renderVideoExport(
    {
      renderVideo: async () => ({
        uri: 'file:///partial.mp4',
        fileName: 'partial.mp4',
        mimeType: 'video/mp4',
        width: 1080,
        height: 1920,
        durationMs: 1000,
      }),
      cleanupPartialFile: async () => {
        cleaned = true;
      },
    },
    {
      profile: { width: 1080, height: 1920, fps: 30, format: 'mp4', quality: 'standard' },
      durationMs: 1000,
      scenes: [{ id: 'scene', startMs: 0, durationMs: 1000, background: 'solid', animations: [] }],
    },
    (state) => states.push(state.status),
    controller.signal,
  );
  assert.equal(result, null);
  assert.equal(cleaned, true);
  assert.deepEqual(states, ['cancelled']);
});

test('Phase 14 story records preserve draft and deletion-safe fields', () => {
  const story = createDraftStory({
    projectId: 'project-1',
    workoutId: 'workout-1',
    templateId: 'template-1',
    title: 'Morning Run',
    now: new Date('2026-12-05T10:00:00.000Z'),
  });
  assert.equal(story.status, 'draft');
  assert.equal(story.deletedAt, null);
  assert.equal(storyRecordSchema.parse(story).favorite, false);
});
