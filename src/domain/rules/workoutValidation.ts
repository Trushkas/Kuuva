import { workoutSchema, type Workout } from '@/src/domain/models/workout';

export function validateWorkout(input: unknown): Workout {
  return workoutSchema.parse(input);
}

export function validateWorkouts(inputs: readonly unknown[]): Workout[] {
  return inputs.map(validateWorkout);
}
