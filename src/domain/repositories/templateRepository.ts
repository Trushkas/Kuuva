import type { TemplateDefinition } from '@/src/domain/models/template';

export interface TemplateRepository {
  getTemplates(): Promise<TemplateDefinition[]>;
  getTemplateById(id: string): Promise<TemplateDefinition | null>;
}
