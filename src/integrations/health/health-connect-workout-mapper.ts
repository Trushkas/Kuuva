import type { ActivityType } from '@/src/domain/models/workout';
import { workoutSchema, type Workout } from '@/src/domain/models/workout';

import { healthWorkoutPayloadSchema, type HealthWorkoutPayload } from './health-source-types';

const exerciseTypeMap: Record<string, ActivityType> = {
  running: 'running',
  walking: 'walking',
  biking: 'cycling',
  cycling: 'cycling',
  hiking: 'hiking',
  swimming: 'swimming',
  strength_training: 'strength_training',
  calisthenics: 'strength_training',
  functional_training: 'functional_training',
  yoga: 'yoga',
};

const pace = (distanceMeters: number | null | undefined, durationSeconds: number) => {
  if (!distanceMeters || distanceMeters <= 0 || durationSeconds <= 0) return null;
  return Math.round((durationSeconds / distanceMeters) * 1000 * 100) / 100;
};

export const mapHealthConnectWorkout = (input: HealthWorkoutPayload): Workout => {
  const payload = healthWorkoutPayloadSchema.parse(input);
  const activityType = exerciseTypeMap[payload.activityType.toLowerCase()] ?? 'other';
  const now = new Date().toISOString();
  const routePoints = payload.route?.points.filter(
    (point) =>
      Number.isFinite(point.latitude) &&
      point.latitude >= -90 &&
      point.latitude <= 90 &&
      Number.isFinite(point.longitude) &&
      point.longitude >= -180 &&
      point.longitude <= 180,
  );
  return workoutSchema.parse({
    id: `health_connect:${payload.sourceWorkoutId}`,
    source: 'health_connect',
    sourceWorkoutId: payload.sourceWorkoutId,
    activityType,
    title: payload.title?.trim() || 'Health Connect workout',
    startDate: payload.startDate,
    endDate: payload.endDate ?? null,
    timeZone: payload.timeZone ?? null,
    durationSeconds: Math.round(payload.durationSeconds),
    distanceMeters: payload.distanceMeters ?? null,
    activeEnergyKcal: payload.activeEnergyKcal ?? null,
    totalEnergyKcal: payload.totalEnergyKcal ?? null,
    averageHeartRateBpm: payload.averageHeartRateBpm ?? null,
    maxHeartRateBpm: payload.maxHeartRateBpm ?? null,
    elevationGainMeters: payload.elevationGainMeters ?? null,
    averagePaceSecondsPerKm: pace(payload.distanceMeters, payload.durationSeconds),
    route: payload.route
      ? {
          schemaVersion: 1,
          id: payload.route.id,
          sourceRouteId: payload.route.sourceRouteId ?? payload.route.id,
          pointCount: routePoints?.length ?? 0,
          distanceMeters: payload.route.distanceMeters ?? null,
          points: routePoints ?? [],
        }
      : null,
    importedAt: now,
    updatedAt: now,
  });
};

export const mapHealthConnectWorkouts = (payloads: HealthWorkoutPayload[]) =>
  payloads.map(mapHealthConnectWorkout);
