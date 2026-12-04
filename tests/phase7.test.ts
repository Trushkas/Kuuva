import test from 'node:test';
import assert from 'node:assert/strict';

import { classifyWorkoutDuplicate } from '@/src/domain/rules/workoutDuplicateDetection';
import { syncWorkoutSource } from '@/src/features/connections/sync-coordinator';
import { LocalWorkoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import type { HealthDataSource } from '@/src/integrations/health/health-source-types';
import { mapHealthWorkouts } from '@/src/integrations/health/healthkit-workout-mapper';
import { getConnectionState } from '@/src/state/healthConnectionStore';

const workout = (overrides: Record<string, unknown> = {}) => ({
  id: 'apple_health:run-1',
  source: 'apple_health' as const,
  sourceWorkoutId: 'run-1',
  activityType: 'running' as const,
  title: 'Run',
  startDate: '2026-12-04T06:00:00+05:30',
  endDate: '2026-12-04T06:45:00+05:30',
  timeZone: 'Asia/Kolkata',
  durationSeconds: 2700,
  distanceMeters: 8000,
  activeEnergyKcal: null,
  totalEnergyKcal: null,
  averageHeartRateBpm: null,
  maxHeartRateBpm: null,
  elevationGainMeters: null,
  averagePaceSecondsPerKm: 337.5,
  importedAt: '2026-12-04T07:00:00Z',
  updatedAt: '2026-12-04T07:00:00Z',
  ...overrides,
});

test('duplicate classifier preserves exact source identity', () => {
  assert.deepEqual(classifyWorkoutDuplicate(workout(), workout()), { kind: 'exact_source_record' });
});

test('duplicate classifier identifies probable cross-source matches without merging', () => {
  const result = classifyWorkoutDuplicate(
    workout({ id: 'health_connect:run-2', source: 'health_connect', sourceWorkoutId: 'run-2' }),
    workout(),
  );
  assert.equal(result.kind, 'probable_cross_source_duplicate');
  assert.equal(result.matchedWorkoutId, 'apple_health:run-1');
});

test('sync coordinator records last successful sync and import count', async () => {
  const repository = new LocalWorkoutRepository([]);
  const source: HealthDataSource = {
    getAvailability: async () => 'available',
    requestWorkoutReadAccess: async () => ({ status: 'request_completed' }),
    queryWorkouts: async () => ({
      hasMore: false,
      workouts: [
        {
          sourceWorkoutId: 'sync-run-1',
          activityType: 'running',
          title: 'Synced run',
          startDate: '2026-12-04T00:30:00Z',
          endDate: '2026-12-04T01:15:00Z',
          durationSeconds: 2700,
          distanceMeters: 8000,
        },
      ],
    }),
  };
  const now = new Date('2026-12-04T02:00:00Z');
  const result = await syncWorkoutSource(
    'apple_health',
    source,
    repository,
    mapHealthWorkouts,
    now,
  );
  const state = getConnectionState('apple_health');
  assert.deepEqual(result, { status: 'imported', count: 1 });
  assert.equal(state.syncStatus, 'success');
  assert.equal(state.lastImportedCount, 1);
  assert.equal(state.lastSuccessfulSyncAt, now.toISOString());
});
