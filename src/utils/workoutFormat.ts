import type { ActivityType, Workout } from '@/src/domain/models/workout';

const importedActivityLabels: Record<ActivityType, string> = {
  running: 'Run',
  walking: 'Walk',
  cycling: 'Ride',
  hiking: 'Hike',
  swimming: 'Swim',
  strength_training: 'Strength Workout',
  functional_training: 'Functional Workout',
  yoga: 'Yoga',
  other: 'Workout',
};

export function getWorkoutDisplayTitle(workout: Workout): string {
  if (workout.source !== 'apple_health' && workout.source !== 'health_connect') {
    return workout.title;
  }
  const hour = new Date(workout.startDate).getHours();
  const timeOfDay =
    hour >= 5 && hour < 12 ? 'Morning' : hour < 17 ? 'Afternoon' : hour < 21 ? 'Evening' : 'Night';
  return `${timeOfDay} ${importedActivityLabels[workout.activityType]}`;
}

export type UnitPreference = 'metric' | 'imperial';

const empty = '—';

export function formatWorkoutDate(iso: string, now = new Date()): string {
  const date = new Date(iso);
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
  const target = new Date(date.getFullYear(), date.getMonth(), date.getDate()).getTime();
  const days = Math.round((today - target) / 86_400_000);
  if (days === 0) return 'Today';
  if (days === 1) return 'Yesterday';
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatWorkoutTime(iso: string): string {
  return new Intl.DateTimeFormat(undefined, { hour: 'numeric', minute: '2-digit' }).format(
    new Date(iso),
  );
}

export function formatDuration(seconds: number | null | undefined): string {
  if (seconds === null || seconds === undefined) return empty;
  const minutes = Math.floor(seconds / 60);
  const hours = Math.floor(minutes / 60);
  return hours > 0 ? `${hours}h ${minutes % 60}m` : `${minutes}m`;
}

export function formatDistance(
  meters: number | null | undefined,
  units: UnitPreference = 'metric',
): string {
  if (meters === null || meters === undefined) return empty;
  if (units === 'imperial') {
    const miles = meters / 1609.344;
    return miles < 0.1
      ? `${Math.round(meters * 3.28084)} ft`
      : `${miles.toFixed(miles < 10 ? 2 : 1)} mi`;
  }
  return meters < 1000
    ? `${Math.round(meters)} m`
    : `${(meters / 1000).toFixed(meters < 10_000 ? 2 : 1)} km`;
}

export function formatPace(secondsPerKm: number | null | undefined): string {
  if (secondsPerKm === null || secondsPerKm === undefined || secondsPerKm <= 0) return empty;
  const minutes = Math.floor(secondsPerKm / 60);
  return `${minutes}:${String(Math.round(secondsPerKm % 60)).padStart(2, '0')} /km`;
}

export function formatSpeed(
  metersPerSecond: number | null | undefined,
  units: UnitPreference = 'metric',
): string {
  if (metersPerSecond === null || metersPerSecond === undefined) return empty;
  const speed = metersPerSecond * (units === 'imperial' ? 2.23694 : 3.6);
  return `${speed.toFixed(1)} ${units === 'imperial' ? 'mph' : 'km/h'}`;
}

export function formatEnergy(kcal: number | null | undefined): string {
  return kcal === null || kcal === undefined ? empty : `${Math.round(kcal)} kcal`;
}

export function formatHeartRate(bpm: number | null | undefined): string {
  return bpm === null || bpm === undefined ? empty : `${Math.round(bpm)} bpm`;
}

export function formatElevation(
  meters: number | null | undefined,
  units: UnitPreference = 'metric',
): string {
  if (meters === null || meters === undefined) return empty;
  const value = units === 'imperial' ? meters * 3.28084 : meters;
  return `${Math.round(value)} ${units === 'imperial' ? 'ft' : 'm'}`;
}
