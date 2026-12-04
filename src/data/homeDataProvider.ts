import type { Workout } from '@/src/domain/models/workout';
import { workoutRepository } from '@/src/data/repositories/localWorkoutRepository';

export type HomeSummary = {
  sampleMode: boolean;
  recentItemCount: number;
  workouts: Workout[];
  totalDistanceMeters: number | null;
  totalCalories: number | null;
  totalDurationSeconds: number;
};
export type HomeDataProvider = { getHomeSummary: () => Promise<HomeSummary> };
export const getHomeSummary = async (): Promise<HomeSummary> => {
  const workouts = await workoutRepository.getWorkouts({ limit: 50 });
  const distanceValues = workouts
    .map((workout) => workout.distanceMeters)
    .filter((value): value is number => value !== null && value !== undefined);
  const calorieValues = workouts
    .map((workout) => workout.activeEnergyKcal)
    .filter((value): value is number => value !== null && value !== undefined);
  return {
    sampleMode:
      workouts.length > 0 && workouts.every((workout) => workout.source === 'manual_fixture'),
    recentItemCount: workouts.length,
    workouts: workouts.slice(0, 3),
    totalDistanceMeters: distanceValues.length
      ? distanceValues.reduce((sum, value) => sum + value, 0)
      : null,
    totalCalories: calorieValues.length
      ? calorieValues.reduce((sum, value) => sum + value, 0)
      : null,
    totalDurationSeconds: workouts.reduce((sum, workout) => sum + workout.durationSeconds, 0),
  };
};
