import type { Workout } from '@/src/domain/models/workout';

export function createExportFileName(
  workout: Workout,
  projectId: string,
  extension: 'png' | 'jpeg',
): string {
  const date = new Date(workout.startDate);
  const stamp = `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, '0')}${String(date.getUTCDate()).padStart(2, '0')}_${String(date.getUTCHours()).padStart(2, '0')}${String(date.getUTCMinutes()).padStart(2, '0')}`;
  const activity = workout.activityType.replace(/[^a-z0-9]+/gi, '_');
  const project = projectId.replace(/[^a-z0-9_-]+/gi, '_').slice(0, 32);
  return `mostra_${activity}_${stamp}_${project}.${extension}`;
}
