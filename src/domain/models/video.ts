import { z } from 'zod';

import { activityTypes, workoutSources } from '@/src/domain/models/workout';
import { workoutMetrics } from '@/src/domain/models/template';

export const videoOutputProfiles = {
  story: { width: 1080, height: 1920, fps: 30, format: 'mp4', quality: 'standard' },
  square: { width: 1080, height: 1080, fps: 30, format: 'mp4', quality: 'standard' },
  portrait: { width: 1080, height: 1350, fps: 30, format: 'mp4', quality: 'standard' },
} as const;

export const videoOutputProfileSchema = z.object({
  width: z.number().int().positive(),
  height: z.number().int().positive(),
  fps: z.literal(30),
  format: z.literal('mp4'),
  quality: z.enum(['standard', 'high']),
});
export type VideoOutputProfile = z.infer<typeof videoOutputProfileSchema>;

export const videoAnimationSchema = z.object({
  type: z.enum(['fade', 'slide', 'scale', 'route_draw', 'marker_travel', 'count_up', 'pulse']),
  startMs: z.number().nonnegative(),
  durationMs: z.number().positive(),
  easing: z.enum(['linear', 'ease_in', 'ease_out', 'ease_in_out']),
  enabled: z.boolean(),
});
export type VideoAnimation = z.infer<typeof videoAnimationSchema>;

export const videoSceneSchema = z.object({
  id: z.string().min(1),
  startMs: z.number().nonnegative(),
  durationMs: z.number().positive(),
  background: z.enum(['solid', 'map', 'image']),
  animations: z.array(videoAnimationSchema),
});
export type VideoScene = z.infer<typeof videoSceneSchema>;

export const videoTemplateSchema = z.object({
  id: z.string().min(1),
  version: z.number().int().positive(),
  title: z.string().min(1),
  description: z.string().min(1),
  supportedActivityTypes: z.array(z.enum(activityTypes)).min(1),
  requiredMetrics: z.array(z.enum(workoutMetrics)),
  optionalMetrics: z.array(z.enum(workoutMetrics)),
  requiresRoute: z.boolean(),
  aspectRatios: z.array(z.enum(['story_9_16', 'portrait_4_5', 'square_1_1'])).min(1),
  defaultDurationMs: z.number().positive(),
  minDurationMs: z.number().positive(),
  maxDurationMs: z.number().positive(),
  scenes: z.array(videoSceneSchema).min(1),
  audioPolicy: z.enum(['silent', 'optional']),
});
export type VideoTemplateDefinition = z.infer<typeof videoTemplateSchema>;

export const exportJobSchema = z.object({
  id: z.string().min(1),
  creationProjectId: z.string().min(1),
  status: z.enum([
    'queued',
    'preparing',
    'rendering',
    'encoding',
    'finalizing',
    'completed',
    'failed',
    'cancelled',
  ]),
  progress: z.number().min(0).max(1).nullable().optional(),
  outputProfile: z.object({
    width: z.number().positive(),
    height: z.number().positive(),
    fps: z.union([z.literal(30), z.literal(60)]),
    format: z.literal('mp4'),
    quality: z.enum(['standard', 'high']),
  }),
  outputUri: z.string().nullable().optional(),
  errorCode: z.string().nullable().optional(),
  retryable: z.boolean(),
});
export type ExportJob = z.infer<typeof exportJobSchema>;

export type VideoWorkoutBinding = {
  source: (typeof workoutSources)[number];
  workoutId: string;
  routePointCount: number;
};
