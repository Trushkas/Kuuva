import { z } from 'zod';

export const storyStatusSchema = z.enum(['draft', 'completed']);
export type StoryStatus = z.infer<typeof storyStatusSchema>;

export const storyRecordSchema = z.object({
  id: z.string().min(1),
  projectId: z.string().min(1),
  workoutId: z.string().min(1),
  templateId: z.string().min(1).optional(),
  title: z.string().min(1),
  status: storyStatusSchema,
  favorite: z.boolean(),
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
  deletedAt: z.string().datetime({ offset: true }).nullable(),
  outputUri: z.string().nullable(),
  outputKind: z.enum(['image', 'video']).nullable(),
});
export type StoryRecord = z.infer<typeof storyRecordSchema>;

export function createDraftStory(input: {
  projectId: string;
  workoutId: string;
  templateId: string;
  title: string;
  now?: Date;
}): StoryRecord {
  const timestamp = (input.now ?? new Date()).toISOString();
  return {
    id: `story-${input.projectId}`,
    projectId: input.projectId,
    workoutId: input.workoutId,
    templateId: input.templateId,
    title: input.title,
    status: 'draft',
    favorite: false,
    createdAt: timestamp,
    updatedAt: timestamp,
    deletedAt: null,
    outputUri: null,
    outputKind: null,
  };
}
