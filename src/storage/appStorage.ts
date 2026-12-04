import type { Workout } from '@/src/domain/models/workout';
import type { StoryRecord } from '@/src/domain/models/story';

type PersistedAppState = {
  hasCompletedOnboarding: boolean;
  workouts: Workout[];
  stories: StoryRecord[];
};

let cachedState: PersistedAppState | null = null;

const isNodeTest = typeof process !== 'undefined' && process.release?.name === 'node';

async function getStateFile() {
  if (isNodeTest) return null;
  const { File, Paths } = await import('expo-file-system');
  return new File(Paths.document, 'kuuva-state.json');
}

const emptyState = (): PersistedAppState => ({
  hasCompletedOnboarding: false,
  workouts: [],
  stories: [],
});

export async function readAppState(): Promise<PersistedAppState> {
  if (isNodeTest) return emptyState();
  if (cachedState) return cachedState;

  const stateFile = await getStateFile();
  if (!stateFile) return emptyState();

  if (!stateFile.exists) {
    cachedState = emptyState();
    return cachedState;
  }

  try {
    const parsed = JSON.parse(await stateFile.text()) as Partial<PersistedAppState>;
    cachedState = {
      hasCompletedOnboarding: parsed.hasCompletedOnboarding === true,
      workouts: Array.isArray(parsed.workouts) ? parsed.workouts : [],
      stories: Array.isArray(parsed.stories) ? parsed.stories : [],
    };
  } catch {
    cachedState = emptyState();
  }

  return cachedState;
}

async function writeAppState(next: PersistedAppState) {
  const stateFile = await getStateFile();
  if (stateFile) stateFile.write(JSON.stringify(next));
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

export async function saveStories(stories: readonly StoryRecord[]) {
  const current = await readAppState();
  await writeAppState({ ...current, stories: [...stories] });
}
