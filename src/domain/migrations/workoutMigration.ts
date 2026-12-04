import { workoutSchema, type Workout } from '@/src/domain/models/workout';

/** Normalizes persisted workout records as the local schema evolves. */
export function migrateWorkout(input: unknown): Workout {
  if (!input || typeof input !== 'object') return workoutSchema.parse(input);
  const candidate = input as Record<string, unknown>;
  const route = candidate.route;
  const migratedRoute =
    route && typeof route === 'object'
      ? {
          ...(route as Record<string, unknown>),
          schemaVersion: (route as Record<string, unknown>).schemaVersion ?? 1,
        }
      : route;
  return workoutSchema.parse({ ...candidate, route: migratedRoute });
}
