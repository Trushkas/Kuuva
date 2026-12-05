import test from 'node:test';
import assert from 'node:assert/strict';

import { connectHealthSource } from '@/src/features/connections/connection-coordinator';
import { LocalWorkoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { mapHealthConnectWorkout } from '@/src/integrations/health/health-connect-workout-mapper';
import type { HealthDataSource } from '@/src/integrations/health/health-source-types';

const payload = {
  sourceWorkoutId: 'hc-run-1',
  activityType: 'running',
  title: 'Health Connect workout',
  startDate: '2026-12-03T01:12:00Z',
  endDate: '2026-12-03T01:58:00Z',
  timeZone: 'Z',
  durationSeconds: 2760,
  distanceMeters: null,
  activeEnergyKcal: null,
  totalEnergyKcal: null,
  averageHeartRateBpm: null,
  maxHeartRateBpm: null,
  elevationGainMeters: null,
};

const source = (
  availability: 'available' | 'update_required',
  granted = true,
): HealthDataSource => ({
  getAvailability: async () => availability,
  requestWorkoutReadAccess: async () =>
    granted
      ? { status: 'request_completed' }
      : { status: 'failed', code: 'HEALTH_CONNECT_PERMISSION_DENIED' },
  queryWorkouts: async () => ({ workouts: [payload], hasMore: false }),
});

test('Health Connect mapper preserves provider identity and missing metrics', () => {
  const workout = mapHealthConnectWorkout(payload);
  assert.equal(workout.id, 'health_connect:hc-run-1');
  assert.equal(workout.source, 'health_connect');
  assert.equal(workout.activityType, 'running');
  assert.equal(workout.distanceMeters, null);
  assert.equal(workout.averageHeartRateBpm, null);
});

test('Health Connect mapper uses other for unsupported exercise types', () => {
  assert.equal(
    mapHealthConnectWorkout({ ...payload, activityType: 'dragon_boat' }).activityType,
    'other',
  );
});

test('Health Connect import uses the shared repository and deduplicates by provider ID', async () => {
  const repository = new LocalWorkoutRepository([]);
  const first = await connectHealthSource(
    source('available'),
    repository,
    (items) => items.map(mapHealthConnectWorkout),
    'Health Connect',
  );
  const second = await connectHealthSource(
    source('available'),
    repository,
    (items) => items.map(mapHealthConnectWorkout),
    'Health Connect',
  );
  assert.deepEqual(first, { status: 'imported', count: 1 });
  assert.deepEqual(second, { status: 'imported', count: 1 });
  assert.equal((await repository.getWorkouts()).length, 1);
});

test('Health Connect update-required status is actionable and does not query', async () => {
  const result = await connectHealthSource(
    source('update_required'),
    new LocalWorkoutRepository([]),
    (items) => items.map(mapHealthConnectWorkout),
    'Health Connect',
  );
  assert.deepEqual(result, {
    status: 'failed',
    message: 'Health Connect needs an update before Mostra can connect.',
  });
});
