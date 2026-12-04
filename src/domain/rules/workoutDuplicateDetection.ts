import type { Workout } from '@/src/domain/models/workout';

export type DuplicateMatchResult =
  | { kind: 'exact_source_record' }
  | { kind: 'probable_cross_source_duplicate'; matchedWorkoutId: string; evidence: string[] }
  | { kind: 'possible_duplicate'; matchedWorkoutId: string; evidence: string[] }
  | { kind: 'no_match' };

const minutesBetween = (left: string, right: string) =>
  Math.abs(new Date(left).getTime() - new Date(right).getTime()) / 60_000;

export const classifyWorkoutDuplicate = (
  incoming: Workout,
  existing: Workout,
): DuplicateMatchResult => {
  if (
    incoming.source === existing.source &&
    incoming.sourceWorkoutId &&
    incoming.sourceWorkoutId === existing.sourceWorkoutId
  ) {
    return { kind: 'exact_source_record' };
  }
  if (incoming.source === existing.source || incoming.activityType !== existing.activityType) {
    return { kind: 'no_match' };
  }

  const evidence: string[] = [];
  const startDelta = minutesBetween(incoming.startDate, existing.startDate);
  const durationDelta = Math.abs(incoming.durationSeconds - existing.durationSeconds);
  if (startDelta <= 5) evidence.push('start_within_5_minutes');
  if (durationDelta <= 120) evidence.push('duration_within_2_minutes');

  const haveDistance = incoming.distanceMeters != null && existing.distanceMeters != null;
  const distanceDelta = haveDistance
    ? Math.abs(incoming.distanceMeters! - existing.distanceMeters!) /
      Math.max(incoming.distanceMeters!, existing.distanceMeters!, 1)
    : null;
  if (distanceDelta != null && distanceDelta <= 0.05) evidence.push('distance_within_5_percent');

  if (evidence.length === 3 || (evidence.length === 2 && !haveDistance && startDelta <= 5)) {
    return { kind: 'probable_cross_source_duplicate', matchedWorkoutId: existing.id, evidence };
  }
  if (startDelta <= 10 && durationDelta <= 300) {
    return {
      kind: 'possible_duplicate',
      matchedWorkoutId: existing.id,
      evidence: [...evidence, 'nearby_time_and_duration'],
    };
  }
  return { kind: 'no_match' };
};
