import type { WorkoutSource } from '@/src/domain/models/workout';

export type SupportedWorkoutSource = Extract<WorkoutSource, 'apple_health' | 'health_connect'>;
export type AccessState =
  'not_requested' | 'available' | 'limited_or_partial' | 'not_available' | 'unknown';
export type SyncStatus = 'idle' | 'checking' | 'syncing' | 'success' | 'partial_success' | 'failed';

export type SourceConnectionState = {
  source: SupportedWorkoutSource;
  availability:
    'available' | 'unavailable' | 'restricted' | 'unsupported' | 'update_required' | 'unknown';
  accessState: AccessState;
  syncStatus: SyncStatus;
  lastAttemptedSyncAt: string | null;
  lastSuccessfulSyncAt: string | null;
  lastImportedCount: number;
  lastErrorMessage: string | null;
};

export const initialConnectionState = (source: SupportedWorkoutSource): SourceConnectionState => ({
  source,
  availability: 'unknown',
  accessState: 'not_requested',
  syncStatus: 'idle',
  lastAttemptedSyncAt: null,
  lastSuccessfulSyncAt: null,
  lastImportedCount: 0,
  lastErrorMessage: null,
});
