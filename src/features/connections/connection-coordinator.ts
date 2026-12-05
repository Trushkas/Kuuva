import type { WritableWorkoutRepository } from '@/src/domain/repositories/workoutRepository';
import { mapHealthWorkouts } from '@/src/integrations/health/healthkit-workout-mapper';
import type { HealthDataSource } from '@/src/integrations/health/health-source-types';
import { HealthSourceError } from '@/src/integrations/health/health-source-types';

export type ConnectionResult =
  | { status: 'imported'; count: number }
  | { status: 'empty' }
  | { status: 'unavailable' }
  | { status: 'restricted' }
  | { status: 'failed'; message: string };

export async function connectHealthSource(
  source: HealthDataSource,
  repository: WritableWorkoutRepository,
  mapWorkouts: typeof mapHealthWorkouts = mapHealthWorkouts,
  providerName = 'Apple Health',
  now = new Date(),
  signal?: AbortSignal,
): Promise<ConnectionResult> {
  const throwIfCancelled = () => {
    if (signal?.aborted)
      throw new HealthSourceError('WORKOUT_SYNC_INTERRUPTED', 'Workout sync was cancelled.');
  };
  if (signal?.aborted) return { status: 'failed', message: 'Workout sync was cancelled.' };
  const availability = await source.getAvailability();
  if (availability === 'unsupported' || availability === 'unavailable')
    return { status: 'unavailable' };
  if (availability === 'update_required') {
    return {
      status: 'failed',
      message: `${providerName} needs an update before Mostra can connect.`,
    };
  }
  if (availability === 'restricted') return { status: 'restricted' };

  const permission = await source.requestWorkoutReadAccess();
  if (permission.status === 'unavailable') return { status: 'unavailable' };
  if (permission.status === 'restricted') return { status: 'restricted' };
  if (permission.status === 'failed') {
    return {
      status: 'failed',
      message: permission.message ?? `${providerName} access could not be requested.`,
    };
  }

  if (signal?.aborted) return { status: 'failed', message: 'Workout sync was cancelled.' };

  try {
    throwIfCancelled();
    const page = await source.queryWorkouts({
      startDate: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: now.toISOString(),
      limit: 100,
    });
    throwIfCancelled();
    if (page.workouts.length === 0) return { status: 'empty' };
    const workouts = mapWorkouts(page.workouts);
    throwIfCancelled();
    await repository.upsertWorkouts(workouts);
    return { status: 'imported', count: workouts.length };
  } catch (error) {
    if (error instanceof HealthSourceError) return { status: 'failed', message: error.message };
    return {
      status: 'failed',
      message: `${providerName} workouts could not be imported. Try again.`,
    };
  }
}

export const connectAppleHealth = (
  source: HealthDataSource,
  repository: WritableWorkoutRepository,
  now?: Date,
  signal?: AbortSignal,
) => connectHealthSource(source, repository, mapHealthWorkouts, 'Apple Health', now, signal);
