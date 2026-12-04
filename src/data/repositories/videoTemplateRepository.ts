import { videoTemplateFixtures } from '@/src/data/fixtures/videoTemplates';
import { videoTemplateSchema, type VideoTemplateDefinition } from '@/src/domain/models/video';

const validatedTemplates = videoTemplateFixtures.map((template) =>
  videoTemplateSchema.parse(template),
);

export const videoTemplateRepository = {
  async getTemplates() {
    return [...validatedTemplates];
  },
  async getTemplateById(id: string) {
    return validatedTemplates.find((template) => template.id === id) ?? null;
  },
};
