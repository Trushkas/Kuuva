import { activityMetadata } from '@/src/domain/models/activityType';
import type { Workout } from '@/src/domain/models/workout';
import type { WorkoutQuery, WorkoutRepository } from '@/src/domain/repositories/workoutRepository';
import { validateWorkouts } from '@/src/domain/rules/workoutValidation';
import { workoutFixtures } from '@/src/data/fixtures/workouts';

export class LocalWorkoutRepository implements WorkoutRepository {
  private workouts = new Map<string, Workout>();

  constructor(seed: readonly Workout[] = validateWorkouts(workoutFixtures)) {
    for (const workout of seed) this.workouts.set(this.key(workout), workout);
  }

  private key(workout: Workout) {
    return `${workout.source}:${workout.sourceWorkoutId ?? workout.id}`;
  }

  async getWorkouts(query: WorkoutQuery = {}): Promise<Workout[]> {
    const search = query.searchText?.trim().toLowerCase();
    const activityTypes = query.activityTypes ?? [];
    const result = [...this.workouts.values()].filter((workout) => {
      const matchesSearch =
        !search ||
        workout.title.toLowerCase().includes(search) ||
        activityMetadata[workout.activityType].label.toLowerCase().includes(search);
      return (
        matchesSearch &&
        (activityTypes.length === 0 || activityTypes.includes(workout.activityType))
      );
    });
    const direction = query.sortDirection === 'asc' ? 1 : -1;
    result.sort((left, right) => {
      if (query.sortBy === 'duration')
        return (left.durationSeconds - right.durationSeconds) * direction;
      if (query.sortBy === 'distance') {
        return ((left.distanceMeters ?? -1) - (right.distanceMeters ?? -1)) * direction;
      }
      return (new Date(left.startDate).getTime() - new Date(right.startDate).getTime()) * direction;
    });
    const offset = query.offset ?? 0;
    return result.slice(offset, query.limit ? offset + query.limit : undefined);
  }

  async getWorkoutById(id: string) {
    return [...this.workouts.values()].find((workout) => workout.id === id) ?? null;
  }

  async upsertWorkouts(workouts: readonly Workout[]) {
    for (const workout of validateWorkouts(workouts)) this.workouts.set(this.key(workout), workout);
  }
}

export const workoutRepository = new LocalWorkoutRepository();
