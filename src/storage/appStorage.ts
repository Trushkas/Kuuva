import { File, Paths } from 'expo-file-system';

import type { Workout } from '@/src/domain/models/workout';

type PersistedAppState = {
  hasCompletedOnboarding: boolean;
  workouts: Workout[];
};

const stateFile = new File(Paths.document, 'kuuva-state.json');
let cachedState: PersistedAppState | null = null;

const emptyState = (): PersistedAppState => ({
  hasCompletedOnboarding: false,
  workouts: [],
});

export async function readAppState(): Promise<PersistedAppState> {
  if (cachedState) return cachedState;

  if (!stateFile.exists) {
    cachedState = emptyState();
    return cachedState;
  }

  try {
    const parsed = JSON.parse(await stateFile.text()) as Partial<PersistedAppState>;
    cachedState = {
      hasCompletedOnboarding: parsed.hasCompletedOnboarding === true,
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
    };
  } catch {
    cachedState = emptyState();
  }

  return cachedState;
}

async function writeAppState(next: PersistedAppState) {
  stateFile.write(JSON.stringify(next));
  cachedState = next;
}

export async function completeOnboarding() {
  const current = await readAppState();
  await writeAppState({ ...current, hasCompletedOnboarding: true });
}

export async function saveWorkouts(workouts: readonly Workout[]) {
  const current = await readAppState();
  await writeAppState({ ...current, workouts: [...workouts] });
}
