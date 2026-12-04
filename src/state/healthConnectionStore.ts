import type {
  SupportedWorkoutSource,
  SourceConnectionState,
} from '@/src/integrations/health/connection-types';
import { initialConnectionState } from '@/src/integrations/health/connection-types';

const states = new Map<SupportedWorkoutSource, SourceConnectionState>();

export const getConnectionState = (source: SupportedWorkoutSource) =>
  states.get(source) ?? initialConnectionState(source);

export const setConnectionState = (
  source: SupportedWorkoutSource,
  update: Partial<SourceConnectionState>,
) => {
  const next = { ...getConnectionState(source), ...update, source };
  states.set(source, next);
  return next;
};

export const resetConnectionState = (source: SupportedWorkoutSource) => {
  states.set(source, initialConnectionState(source));
};
