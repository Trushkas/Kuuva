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

export async function connectAppleHealth(
  source: HealthDataSource,
  repository: WritableWorkoutRepository,
  now = new Date(),
): Promise<ConnectionResult> {
  const availability = await source.getAvailability();
  if (availability === 'unsupported' || availability === 'unavailable')
    return { status: 'unavailable' };
  if (availability === 'restricted') return { status: 'restricted' };

  const permission = await source.requestWorkoutReadAccess();
  if (permission.status === 'unavailable') return { status: 'unavailable' };
  if (permission.status === 'restricted') return { status: 'restricted' };
  if (permission.status === 'failed') {
    return {
      status: 'failed',
      message: permission.message ?? 'Apple Health access could not be requested.',
    };
  }

  try {
    const page = await source.queryWorkouts({
      startDate: new Date(now.getTime() - 180 * 24 * 60 * 60 * 1000).toISOString(),
      endDate: now.toISOString(),
      limit: 100,
    });
    if (page.workouts.length === 0) return { status: 'empty' };
    const workouts = mapHealthWorkouts(page.workouts);
    await repository.upsertWorkouts(workouts);
    return { status: 'imported', count: workouts.length };
  } catch (error) {
    if (error instanceof HealthSourceError) return { status: 'failed', message: error.message };
    return { status: 'failed', message: 'Apple Health workouts could not be imported. Try again.' };
  }
}
