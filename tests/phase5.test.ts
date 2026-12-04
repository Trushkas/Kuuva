import test from 'node:test';
import assert from 'node:assert/strict';

import { connectAppleHealth } from '@/src/features/connections/connection-coordinator';
import { LocalWorkoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { mapHealthWorkout } from '@/src/integrations/health/healthkit-workout-mapper';
import type {
  HealthDataSource,
  HealthWorkoutPage,
} from '@/src/integrations/health/health-source-types';

const payload = {
  sourceWorkoutId: 'hk-run-1',
  activityType: 'running',
  title: 'Apple Health run',
  startDate: '2026-12-03T06:42:00+05:30',
  endDate: '2026-12-03T07:28:00+05:30',
  timeZone: 'Asia/Kolkata',
  durationSeconds: 2760,
  distanceMeters: 8420,
  activeEnergyKcal: 604,
  totalEnergyKcal: null,
  averageHeartRateBpm: null,
  maxHeartRateBpm: null,
  elevationGainMeters: null,
};

const source = (page: HealthWorkoutPage): HealthDataSource => ({
  getAvailability: async () => 'available',
  requestWorkoutReadAccess: async () => ({ status: 'request_completed' }),
  queryWorkouts: async () => page,
});

test('HealthKit mapper normalizes units and preserves missing metrics as null', () => {
  const workout = mapHealthWorkout(payload);
  assert.equal(workout.id, 'apple_health:hk-run-1');
  assert.equal(workout.source, 'apple_health');
  assert.equal(workout.distanceMeters, 8420);
  assert.equal(workout.averageHeartRateBpm, null);
  assert.equal(workout.averagePaceSecondsPerKm, 327.79);
});

test('unknown HealthKit activity types map deliberately to other', () => {
  const workout = mapHealthWorkout({ ...payload, activityType: 'unknown_platform_type' });
  assert.equal(workout.activityType, 'other');
});

test('Apple Health import upserts the same source workout without duplicates', async () => {
  const repository = new LocalWorkoutRepository([]);
  const page = { workouts: [payload], hasMore: false };
  const first = await connectAppleHealth(
    source(page),
    repository,
    new Date('2026-12-04T00:00:00Z'),
  );
  const second = await connectAppleHealth(
    source(page),
    repository,
    new Date('2026-12-04T00:00:00Z'),
  );
  const workouts = await repository.getWorkouts();
  assert.deepEqual(first, { status: 'imported', count: 1 });
  assert.deepEqual(second, { status: 'imported', count: 1 });
  assert.equal(workouts.length, 1);
});

test('empty HealthKit queries remain neutral instead of becoming permission denied', async () => {
  const repository = new LocalWorkoutRepository([]);
  const result = await connectAppleHealth(source({ workouts: [], hasMore: false }), repository);
  assert.deepEqual(result, { status: 'empty' });
});
