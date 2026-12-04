import test from 'node:test';
import assert from 'node:assert/strict';

import { animationProgress, sceneAtTime } from '@/src/rendering/animation/timeline';
import { validateVideoTimeline } from '@/src/domain/rules/videoValidation';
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
