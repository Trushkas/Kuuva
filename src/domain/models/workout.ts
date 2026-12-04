import { z } from 'zod';

export const workoutSources = [
  'apple_health',
  'health_connect',
  'strava',
  'manual_fixture',
] as const;
export type WorkoutSource = (typeof workoutSources)[number];

export const activityTypes = [
  'running',
  'walking',
  'cycling',
  'hiking',
  'swimming',
  'strength_training',
  'functional_training',
  'yoga',
  'other',
] as const;
export type ActivityType = (typeof activityTypes)[number];

export const workoutRouteReferenceSchema = z.object({
  schemaVersion: z.number().int().positive().optional(),
  id: z.string().min(1),
  sourceRouteId: z.string().min(1).nullable().optional(),
  pointCount: z.number().int().nonnegative().nullable().optional(),
  distanceMeters: z.number().nonnegative().nullable().optional(),
  points: z
    .array(
      z.object({
        latitude: z.number().min(-90).max(90),
        longitude: z.number().min(-180).max(180),
        timestamp: z.string().datetime({ offset: true }).nullable().optional(),
        elevationMeters: z.number().nullable().optional(),
      }),
    )
    .optional(),
});

const optionalMetric = z.number().nonnegative().nullable().optional();

export const workoutSchema = z
  .object({
    id: z.string().min(1),
    source: z.enum(workoutSources),
    sourceWorkoutId: z.string().min(1).nullable().optional(),
    activityType: z.enum(activityTypes),
    title: z.string().min(1),
    startDate: z.string().datetime({ offset: true }),
    endDate: z.string().datetime({ offset: true }).nullable().optional(),
    timeZone: z.string().nullable().optional(),
    durationSeconds: z.number().int().nonnegative(),
    distanceMeters: optionalMetric,
    activeEnergyKcal: optionalMetric,
    totalEnergyKcal: optionalMetric,
    averageHeartRateBpm: optionalMetric,
    maxHeartRateBpm: optionalMetric,
    elevationGainMeters: optionalMetric,
    averagePaceSecondsPerKm: optionalMetric,
    averageSpeedMetersPerSecond: optionalMetric,
    route: workoutRouteReferenceSchema.nullable().optional(),
    importedAt: z.string().datetime({ offset: true }),
    updatedAt: z.string().datetime({ offset: true }),
  })
  .superRefine((workout, context) => {
    if (
      workout.endDate &&
      new Date(workout.endDate).getTime() < new Date(workout.startDate).getTime()
    ) {
      context.addIssue({
        code: 'custom',
        message: 'endDate cannot be before startDate',
        path: ['endDate'],
      });
    }
  });

export type Workout = z.infer<typeof workoutSchema>;
