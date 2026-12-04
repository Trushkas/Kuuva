import { activityMetadata } from '@/src/domain/models/activityType';
import type { Workout } from '@/src/domain/models/workout';
import type { WorkoutQuery, WorkoutRepository } from '@/src/domain/repositories/workoutRepository';
import { validateWorkouts } from '@/src/domain/rules/workoutValidation';
import { workoutFixtures } from '@/src/data/fixtures/workouts';

const validatedFixtures = validateWorkouts(workoutFixtures);

export class FixtureWorkoutRepository implements WorkoutRepository {
  constructor(private readonly workouts: readonly Workout[] = validatedFixtures) {}

  async getWorkouts(query: WorkoutQuery = {}): Promise<Workout[]> {
    const search = query.searchText?.trim().toLowerCase();
    const activityTypes = query.activityTypes ?? [];
    let result = this.workouts.filter((workout) => {
      const matchesSearch =
        !search ||
        workout.title.toLowerCase().includes(search) ||
        activityMetadata[workout.activityType].label.toLowerCase().includes(search);
      const matchesActivity =
        activityTypes.length === 0 || activityTypes.includes(workout.activityType);
      return matchesSearch && matchesActivity;
    });
    const direction = query.sortDirection === 'asc' ? 1 : -1;
    result = [...result].sort((left, right) => {
      if (query.sortBy === 'duration')
        return (left.durationSeconds - right.durationSeconds) * direction;
      if (query.sortBy === 'distance')
        return ((left.distanceMeters ?? -1) - (right.distanceMeters ?? -1)) * direction;
      return (new Date(left.startDate).getTime() - new Date(right.startDate).getTime()) * direction;
    });
    const offset = query.offset ?? 0;
    return result.slice(offset, query.limit ? offset + query.limit : undefined);
  }

  async getWorkoutById(id: string): Promise<Workout | null> {
    return this.workouts.find((workout) => workout.id === id) ?? null;
  }
}

export const workoutRepository = new FixtureWorkoutRepository();
