import test from 'node:test';
import assert from 'node:assert/strict';

import { mapHealthWorkout } from '@/src/integrations/health/healthkit-workout-mapper';
import { connectHealthSource } from '@/src/features/connections/connection-coordinator';
import { disconnectHealthSource } from '@/src/features/connections/disconnect-coordinator';
import { LocalWorkoutRepository } from '@/src/data/repositories/localWorkoutRepository';
import { migrateWorkout } from '@/src/domain/migrations/workoutMigration';
import { workoutFixtures } from '@/src/data/fixtures/workouts';
import {
  projectRoute,
  routeBounds,
  routeDistanceMeters,
  simplifyRoute,
} from '@/src/rendering/route/routeGeometry';

test('route projection unwraps antimeridian crossings without mutating source points', () => {
  const points = [
    { latitude: 10, longitude: 179.8 },
    { latitude: 10.001, longitude: -179.9 },
  ];
  const before = JSON.stringify(points);
  const projected = projectRoute(points);
  assert.equal(projected.length, 2);
  assert.ok(routeDistanceMeters(points) < 100_000);
  assert.equal(JSON.stringify(points), before);
});

test('route geometry provides bounds and real-world distance', () => {
  const points = [
    { latitude: 0, longitude: 0 },
    { latitude: 0, longitude: 0.01 },
  ];
  const bounds = routeBounds(points);
  assert.deepEqual(bounds, { minLatitude: 0, maxLatitude: 0, minLongitude: 0, maxLongitude: 0.01 });
  assert.ok(routeDistanceMeters(points) > 1_000);
});

test('HealthKit route mapping drops invalid points and keeps the route identity', () => {
  const workout = mapHealthWorkout({
    sourceWorkoutId: 'route-1',
    activityType: 'walking',
    title: 'Walk',
    startDate: '2026-12-05T08:00:00.000Z',
    endDate: '2026-12-05T08:30:00.000Z',
    timeZone: 'UTC',
    durationSeconds: 1800,
    route: {
      id: 'route-source-1',
      points: [
        { latitude: 1, longitude: 2 },
        { latitude: 100, longitude: 2 },
      ],
    },
  });
  assert.equal(workout.route?.sourceRouteId, 'route-source-1');
  assert.equal(workout.route?.pointCount, 1);
  assert.equal(simplifyRoute(workout.route?.points ?? []).length, 1);
});

test('legacy route records receive the current route schema version during migration', () => {
  const legacy = structuredClone(workoutFixtures[0]!) as Record<string, unknown>;
  const route = legacy.route as Record<string, unknown>;
  delete route.schemaVersion;
  const migrated = migrateWorkout(legacy);
  assert.equal(migrated.route?.schemaVersion, 1);
});

test('explicit source deletion removes imported workouts and embedded routes', async () => {
  const repository = new LocalWorkoutRepository([]);
  const imported = mapHealthWorkout({
    sourceWorkoutId: 'delete-me',
    activityType: 'walking',
    title: 'Delete me',
    startDate: '2026-12-05T08:00:00.000Z',
    endDate: '2026-12-05T08:30:00.000Z',
    durationSeconds: 1800,
    route: { id: 'route-delete-me', points: [{ latitude: 1, longitude: 2 }] },
  });
  await repository.upsertWorkouts([imported]);
  const result = await disconnectHealthSource('apple_health', repository, {
    deleteLocalData: true,
  });
  assert.equal(result.deletedCount, 1);
  assert.equal(await repository.getWorkoutById(imported.id), null);
});

test('cancelled sync does not query or write a partial import', async () => {
  const controller = new AbortController();
  controller.abort();
  let queried = false;
  const repository = new LocalWorkoutRepository([]);
  const result = await connectHealthSource(
    {
      getAvailability: async () => 'available',
      requestWorkoutReadAccess: async () => ({ status: 'request_completed' }),
      queryWorkouts: async () => {
        queried = true;
        return { workouts: [], hasMore: false };
      },
    },
    repository,
    (items) => items.map(mapHealthWorkout),
    'Apple Health',
    new Date(),
    controller.signal,
  );
  assert.deepEqual(result, { status: 'failed', message: 'Workout sync was cancelled.' });
  assert.equal(queried, false);
  assert.equal((await repository.getWorkouts()).length, 0);
});
