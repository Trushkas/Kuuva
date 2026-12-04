import { createDraftStory, storyRecordSchema, type StoryRecord } from '@/src/domain/models/story';
import { readAppState, saveStories } from '@/src/storage/appStorage';

class StoryRepository {
  private stories = new Map<string, StoryRecord>();
  private hydrated: Promise<void>;

  constructor() {
    this.hydrated = readAppState().then((state) => {
      for (const story of state.stories) {
        const parsed = storyRecordSchema.safeParse(story);
        if (parsed.success) this.stories.set(parsed.data.id, parsed.data);
      }
    });
  }

  private async persist() {
    await saveStories([...this.stories.values()]);
  }

  async upsertDraft(input: Parameters<typeof createDraftStory>[0]) {
    await this.hydrated;
    const existing = this.stories.get(`story-${input.projectId}`);
    const next = existing
      ? { ...existing, title: input.title, updatedAt: (input.now ?? new Date()).toISOString() }
      : createDraftStory(input);
    this.stories.set(next.id, next);
    await this.persist();
    return next;
  }

  async markCompleted(input: {
    projectId: string;
    outputUri: string;
    outputKind: 'image' | 'video';
  }) {
    await this.hydrated;
    const story = this.stories.get(`story-${input.projectId}`);
    if (!story) return null;
    const next = {
      ...story,
      status: 'completed' as const,
      outputUri: input.outputUri,
      outputKind: input.outputKind,
      updatedAt: new Date().toISOString(),
    };
    this.stories.set(next.id, next);
    await this.persist();
    return next;
  }

  async list(options: { includeDeleted?: boolean } = {}) {
    await this.hydrated;
    return [...this.stories.values()]
      .filter((story) => options.includeDeleted || story.deletedAt === null)
      .sort(
        (left, right) => new Date(right.updatedAt).getTime() - new Date(left.updatedAt).getTime(),
      );
  }

  async toggleFavorite(id: string) {
    await this.hydrated;
    const story = this.stories.get(id);
    if (!story) return null;
    const next = { ...story, favorite: !story.favorite, updatedAt: new Date().toISOString() };
    this.stories.set(id, next);
    await this.persist();
    return next;
  }

  async moveToTrash(id: string) {
    await this.hydrated;
    const story = this.stories.get(id);
    if (!story) return false;
    this.stories.set(id, {
      ...story,
      deletedAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    });
    await this.persist();
    return true;
  }

  async recover(id: string) {
    await this.hydrated;
    const story = this.stories.get(id);
    if (!story) return false;
    this.stories.set(id, { ...story, deletedAt: null, updatedAt: new Date().toISOString() });
    await this.persist();
    return true;
  }

  async permanentlyDelete(id: string) {
    await this.hydrated;
    const deleted = this.stories.delete(id);
    if (deleted) await this.persist();
    return deleted;
  }
}

export const storyRepository = new StoryRepository();
