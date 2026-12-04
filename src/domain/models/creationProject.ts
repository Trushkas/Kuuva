import { z } from 'zod';

import { workoutMetrics } from '@/src/domain/models/template';

export const creationCustomizationSchema = z.object({
  themeId: z.string().min(1),
  accentColor: z
    .string()
    .regex(/^#[0-9A-Fa-f]{6}$/)
    .nullable()
    .optional(),
  backgroundOverride: z.string().nullable().optional(),
  visibleMetrics: z.array(z.enum(workoutMetrics)),
  titleVisible: z.boolean(),
  activityLabelVisible: z.boolean(),
});
export const creationProjectSchema = z.object({
  id: z.string().min(1),
  workoutId: z.string().min(1),
  templateId: z.string().min(1),
  templateVersion: z.number().int().positive(),
  titleOverride: z.string().nullable().optional(),
  customization: creationCustomizationSchema,
  createdAt: z.string().datetime({ offset: true }),
  updatedAt: z.string().datetime({ offset: true }),
});
export type CreationCustomization = z.infer<typeof creationCustomizationSchema>;
export type CreationProject = z.infer<typeof creationProjectSchema>;

export function createCreationProject(
  workoutId: string,
  template: {
    id: string;
    version: number;
    customization: {
      themeIds: string[];
      accentColors: string[];
      allowTitleVisibility: boolean;
      allowActivityLabelVisibility: boolean;
    };
  },
  now = new Date(),
): CreationProject {
  const timestamp = now.toISOString();
  return {
    id: `project-${workoutId}-${template.id}`,
    workoutId,
    templateId: template.id,
    templateVersion: template.version,
    customization: {
      themeId: template.customization.themeIds[0] ?? 'default',
      accentColor: template.customization.accentColors[0] ?? null,
      visibleMetrics: [],
      titleVisible: template.customization.allowTitleVisibility,
      activityLabelVisible: template.customization.allowActivityLabelVisibility,
    },
    createdAt: timestamp,
    updatedAt: timestamp,
  };
}
