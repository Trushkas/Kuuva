import { z } from 'zod';

import { activityTypes } from '@/src/domain/models/workout';

export const workoutMetrics = [
  'duration',
  'distance',
  'pace',
  'speed',
  'activeEnergy',
  'totalEnergy',
  'averageHeartRate',
  'maxHeartRate',
  'elevationGain',
] as const;
export type WorkoutMetric = (typeof workoutMetrics)[number];
export const aspectRatios = ['portrait_4_5', 'story_9_16', 'square_1_1'] as const;
export type TemplateAspectRatio = (typeof aspectRatios)[number];

const coordinate = z.number().nonnegative();
const elementBase = z.object({
  id: z.string().min(1),
  x: coordinate,
  y: coordinate,
  width: z.number().positive(),
  height: z.number().positive(),
  styleToken: z.string().min(1),
});
const templateElementSchema = z.discriminatedUnion('type', [
  elementBase.extend({ type: z.literal('metric'), metric: z.enum(workoutMetrics) }),
  elementBase.extend({ type: z.literal('title') }),
  elementBase.extend({ type: z.literal('activityLabel') }),
  elementBase.extend({ type: z.literal('decoration'), asset: z.string().min(1) }),
]);

export const templateSchema = z
  .object({
    id: z.string().min(1),
    version: z.number().int().positive(),
    name: z.string().min(1),
    description: z.string().min(1),
    supportedActivityTypes: z.array(z.enum(activityTypes)).min(1),
    requiredMetrics: z.array(z.enum(workoutMetrics)),
    optionalMetrics: z.array(z.enum(workoutMetrics)),
    aspectRatio: z.enum(aspectRatios),
    canvasWidth: z.number().positive(),
    canvasHeight: z.number().positive(),
    previewAsset: z.string().nullable().optional(),
    background: z.object({
      type: z.enum(['solid', 'gradient', 'image']),
      value: z.string().min(1),
    }),
    layout: z.object({ elements: z.array(templateElementSchema) }),
    customization: z.object({
      themeIds: z.array(z.string().min(1)).min(1),
      accentColors: z.array(z.string().regex(/^#[0-9A-Fa-f]{6}$/)).min(1),
      allowTitleOverride: z.boolean(),
      allowMetricVisibility: z.boolean(),
      allowTitleVisibility: z.boolean(),
      allowActivityLabelVisibility: z.boolean(),
    }),
    outputModes: z.array(z.literal('static')).min(1),
  })
  .superRefine((template, context) => {
    const ids = template.layout.elements.map((element) => element.id);
    if (new Set(ids).size !== ids.length)
      context.addIssue({
        code: 'custom',
        message: 'Template element IDs must be unique',
        path: ['layout', 'elements'],
      });
  });

export type TemplateDefinition = z.infer<typeof templateSchema>;
