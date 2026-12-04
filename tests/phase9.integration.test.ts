import test from 'node:test';
import assert from 'node:assert/strict';

import { LocalWorkoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import { templateFixtures } from '@/src/data/fixtures/templates';

test('persisted workout repository can select a walking static template', async () => {
  const repository = new LocalWorkoutRepository([
    {
      id: 'health_connect:walk-1',
      source: 'health_connect',
      sourceWorkoutId: 'walk-1',
      activityType: 'walking',
      title: 'Morning walk',
      startDate: '2026-12-04T06:00:00+05:30',
      endDate: '2026-12-04T06:30:00+05:30',
      timeZone: 'Asia/Kolkata',
      durationSeconds: 1800,
      distanceMeters: 2400,
      activeEnergyKcal: null,
      totalEnergyKcal: null,
      averageHeartRateBpm: null,
      maxHeartRateBpm: null,
      elevationGainMeters: null,
      averagePaceSecondsPerKm: 750,
      importedAt: '2026-12-04T07:00:00+05:30',
      updatedAt: '2026-12-04T07:00:00+05:30',
    },
  ]);
  const workout = await repository.getWorkoutById('health_connect:walk-1');
  assert.ok(workout);
  assert.ok(
    templateFixtures.some(
      (template) => evaluateTemplateCompatibility(template, workout).compatible,
    ),
  );
});
