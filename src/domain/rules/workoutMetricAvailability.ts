import type { Workout } from '@/src/domain/models/workout';
import type { WorkoutMetric } from '@/src/domain/models/template';

export function hasWorkoutMetric(workout: Workout, metric: WorkoutMetric): boolean {
  if (metric === 'duration') return workout.durationSeconds > 0;
  if (metric === 'distance')
    return (
      workout.distanceMeters !== null &&
      workout.distanceMeters !== undefined &&
      workout.distanceMeters > 0
    );
  if (metric === 'pace')
    return (
      (workout.averagePaceSecondsPerKm !== null &&
        workout.averagePaceSecondsPerKm !== undefined &&
        workout.averagePaceSecondsPerKm > 0) ||
      (hasWorkoutMetric(workout, 'distance') && workout.durationSeconds > 0)
    );
  if (metric === 'speed')
    return (
      (workout.averageSpeedMetersPerSecond !== null &&
        workout.averageSpeedMetersPerSecond !== undefined &&
        workout.averageSpeedMetersPerSecond > 0) ||
      (hasWorkoutMetric(workout, 'distance') && workout.durationSeconds > 0)
    );
  const fieldMap: Record<
    Exclude<WorkoutMetric, 'duration' | 'distance' | 'pace' | 'speed'>,
    keyof Workout
  > = {
    activeEnergy: 'activeEnergyKcal',
    totalEnergy: 'totalEnergyKcal',
    averageHeartRate: 'averageHeartRateBpm',
    maxHeartRate: 'maxHeartRateBpm',
    elevationGain: 'elevationGainMeters',
  };
  const value = workout[fieldMap[metric]];
  return typeof value === 'number' && value >= 0;
}
