import type { Workout } from '@/src/domain/models/workout';
import { migrateWorkout } from '@/src/domain/migrations/workoutMigration';

export function validateWorkout(input: unknown): Workout {
  return migrateWorkout(input);
}

export function validateWorkouts(inputs: readonly unknown[]): Workout[] {
  return inputs.map(validateWorkout);
}
