import type { ActivityType, Workout } from '@/src/domain/models/workout';

export type WorkoutQuery = {
  searchText?: string;
  activityTypes?: ActivityType[];
  sortBy?: 'startDate' | 'duration' | 'distance';
  sortDirection?: 'asc' | 'desc';
  limit?: number;
  offset?: number;
};

export interface WorkoutRepository {
  getWorkouts(query?: WorkoutQuery): Promise<Workout[]>;
  getWorkoutById(id: string): Promise<Workout | null>;
}

export type WritableWorkoutRepository = WorkoutRepository & {
  upsertWorkouts(workouts: readonly Workout[]): Promise<void>;
  deleteWorkout(id: string): Promise<boolean>;
  deleteWorkoutsBySource(source: Workout['source']): Promise<number>;
};
