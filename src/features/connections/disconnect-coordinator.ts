import type { WritableWorkoutRepository } from '@/src/domain/repositories/workoutRepository';
import type { SupportedWorkoutSource } from '@/src/integrations/health/connection-types';
import { resetConnectionState } from '@/src/state/healthConnectionStore';

const sourceToWorkoutSource = (source: SupportedWorkoutSource) => source;

export async function disconnectHealthSource(
  source: SupportedWorkoutSource,
  repository: WritableWorkoutRepository,
  options: { deleteLocalData?: boolean } = {},
) {
  const deletedCount = options.deleteLocalData
    ? await repository.deleteWorkoutsBySource(sourceToWorkoutSource(source))
    : 0;
  resetConnectionState(source);
  return { source, deletedCount };
}
