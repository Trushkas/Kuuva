import type { WritableWorkoutRepository } from '@/src/domain/repositories/workoutRepository';
import type { HealthDataSource } from '@/src/integrations/health/health-source-types';
import type { SupportedWorkoutSource } from '@/src/integrations/health/connection-types';
import { connectHealthSource } from './connection-coordinator';
import { getConnectionState, setConnectionState } from '@/src/state/healthConnectionStore';

const activeSources = new Set<SupportedWorkoutSource>();

export async function syncWorkoutSource(
  sourceName: SupportedWorkoutSource,
  source: HealthDataSource,
  repository: WritableWorkoutRepository,
  mapper: Parameters<typeof connectHealthSource>[2],
  now = new Date(),
  signal?: AbortSignal,
) {
  const current = getConnectionState(sourceName);
  if (activeSources.has(sourceName) || current.syncStatus === 'syncing') {
    return { status: 'failed' as const, message: 'A sync is already in progress.' };
  }
  activeSources.add(sourceName);
  setConnectionState(sourceName, {
    syncStatus: 'checking',
    lastAttemptedSyncAt: now.toISOString(),
    lastErrorMessage: null,
  });
  try {
    const result = await connectHealthSource(source, repository, mapper, sourceName, now, signal);
    if (result.status === 'imported') {
      setConnectionState(sourceName, {
        availability: 'available',
        accessState: 'available',
        syncStatus: 'success',
        lastSuccessfulSyncAt: now.toISOString(),
        lastImportedCount: result.count,
      });
    } else if (result.status === 'empty') {
      setConnectionState(sourceName, {
        availability: 'available',
        accessState: 'available',
        syncStatus: 'success',
        lastSuccessfulSyncAt: now.toISOString(),
        lastImportedCount: 0,
      });
    } else {
      setConnectionState(sourceName, {
        syncStatus: 'failed',
        lastErrorMessage: result.status === 'failed' ? result.message : 'Provider unavailable.',
      });
    }
    return result;
  } finally {
    activeSources.delete(sourceName);
  }
}
