import { templateFixtures } from '@/src/data/fixtures/templates';
import { templateSchema, type TemplateDefinition } from '@/src/domain/models/template';
import type { TemplateRepository } from '@/src/domain/repositories/templateRepository';

const validatedTemplates = templateFixtures.map((template) => templateSchema.parse(template));
export class FixtureTemplateRepository implements TemplateRepository {
  async getTemplates(): Promise<TemplateDefinition[]> {
    return [...validatedTemplates];
  }
  async getTemplateById(id: string): Promise<TemplateDefinition | null> {
    return validatedTemplates.find((template) => template.id === id) ?? null;
  }
}
export const templateRepository = new FixtureTemplateRepository();
