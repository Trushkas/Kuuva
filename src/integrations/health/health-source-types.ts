import { z } from 'zod';

export const healthAvailabilitySchema = z.enum([
  'available',
  'unavailable',
  'restricted',
  'unsupported',
  'update_required',
]);
export type HealthAvailability = z.infer<typeof healthAvailabilitySchema>;

export const healthErrorCodes = [
  'HEALTHKIT_UNAVAILABLE',
  'HEALTHKIT_RESTRICTED',
  'HEALTHKIT_CONFIGURATION_INVALID',
  'HEALTHKIT_AUTHORIZATION_REQUEST_FAILED',
  'HEALTHKIT_QUERY_FAILED',
  'HEALTHKIT_MAPPING_FAILED',
  'HEALTHKIT_BRIDGE_ERROR',
  'HEALTH_CONNECT_UNAVAILABLE',
  'HEALTH_CONNECT_INSTALL_REQUIRED',
  'HEALTH_CONNECT_UPDATE_REQUIRED',
  'HEALTH_CONNECT_PERMISSION_DENIED',
  'HEALTH_CONNECT_QUERY_FAILED',
  'WORKOUT_PERSISTENCE_FAILED',
  'WORKOUT_SYNC_INTERRUPTED',
] as const;
export type HealthErrorCode = (typeof healthErrorCodes)[number];

export class HealthSourceError extends Error {
  constructor(
    public readonly code: HealthErrorCode,
    message: string,
  ) {
    super(message);
    this.name = 'HealthSourceError';
  }
}

export type HealthPermissionRequestResult =
  | { status: 'request_completed' }
  | { status: 'unavailable' }
  | { status: 'restricted' }
  | { status: 'failed'; code: HealthErrorCode; message?: string };

export type WorkoutQueryOptions = {
  startDate?: string;
  endDate?: string;
  limit?: number;
  cursor?: string | null;
};

export const healthRoutePointSchema = z.object({
  latitude: z.number(),
  longitude: z.number(),
  timestamp: z.string().datetime({ offset: true }).nullable().optional(),
  elevationMeters: z.number().nullable().optional(),
});

export const healthRouteSchema = z.object({
  id: z.string().min(1),
  sourceRouteId: z.string().min(1).optional(),
  pointCount: z.number().int().nonnegative().nullable().optional(),
  distanceMeters: z.number().nonnegative().nullable().optional(),
  points: z.array(healthRoutePointSchema),
});

export const healthWorkoutPayloadSchema = z.object({
  sourceWorkoutId: z.string().min(1),
  activityType: z.string().min(1),
  title: z.string().min(1).nullable().optional(),
  startDate: z.string().datetime({ offset: true }),
  endDate: z.string().datetime({ offset: true }).nullable().optional(),
  timeZone: z.string().nullable().optional(),
  durationSeconds: z.number().nonnegative(),
  distanceMeters: z.number().nonnegative().nullable().optional(),
  activeEnergyKcal: z.number().nonnegative().nullable().optional(),
  totalEnergyKcal: z.number().nonnegative().nullable().optional(),
  averageHeartRateBpm: z.number().nonnegative().nullable().optional(),
  maxHeartRateBpm: z.number().nonnegative().nullable().optional(),
  elevationGainMeters: z.number().nonnegative().nullable().optional(),
  route: healthRouteSchema.nullable().optional(),
});
export type HealthWorkoutPayload = z.infer<typeof healthWorkoutPayloadSchema>;

export type HealthWorkoutPage = {
  workouts: HealthWorkoutPayload[];
  nextCursor?: string | null;
  hasMore: boolean;
};

export interface HealthDataSource {
  getAvailability(): Promise<HealthAvailability>;
  requestWorkoutReadAccess(): Promise<HealthPermissionRequestResult>;
  queryWorkouts(options: WorkoutQueryOptions): Promise<HealthWorkoutPage>;
}
