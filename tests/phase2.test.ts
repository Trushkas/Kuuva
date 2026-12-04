import assert from 'node:assert/strict';
import test from 'node:test';

import { workoutSchema } from '@/src/domain/models/workout';
import { FixtureWorkoutRepository } from '@/src/data/repositories/fixtureWorkoutRepository';
import { formatDistance, formatDuration, formatPace } from '@/src/utils/workoutFormat';

test('valid workout accepts missing optional metrics', () => {
  const workout = workoutSchema.parse({
    id: 'test-1',
    source: 'manual_fixture',
    activityType: 'yoga',
    title: 'Test Yoga',
    startDate: '2026-12-01T08:00:00+05:30',
    durationSeconds: 1800,
    importedAt: '2026-12-01T04:00:00Z',
    updatedAt: '2026-12-01T04:00:00Z',
  });
  assert.equal(workout.distanceMeters, undefined);
});

test('workout validation rejects negative duration and reversed dates', () => {
  assert.throws(() =>
    workoutSchema.parse({
      id: 'bad',
      source: 'manual_fixture',
      activityType: 'running',
      title: 'Bad',
      startDate: '2026-12-02T08:00:00Z',
      endDate: '2026-12-01T08:00:00Z',
      durationSeconds: -1,
      importedAt: '2026-12-01T04:00:00Z',
      updatedAt: '2026-12-01T04:00:00Z',
    }),
  );
});

test('fixture repository searches, filters, and sorts by newest first', async () => {
  const repository = new FixtureWorkoutRepository();
  const searched = await repository.getWorkouts({ searchText: 'cycling' });
  assert.equal(searched.length, 1);
  assert.equal(searched[0]?.activityType, 'cycling');
  const running = await repository.getWorkouts({ activityTypes: ['running'] });
  assert.equal(running.length, 1);
  const all = await repository.getWorkouts();
  assert.equal(all[0]?.id, 'fixture-run-001');
  assert.equal(await repository.getWorkoutById('missing'), null);
});

test('formatters never render missing values as zero', () => {
  assert.equal(formatDistance(null), '—');
  assert.equal(formatDuration(undefined), '—');
  assert.equal(formatPace(null), '—');
  assert.equal(formatDistance(8420), '8.42 km');
});
