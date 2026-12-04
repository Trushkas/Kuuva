import type { TemplateDefinition, WorkoutMetric } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { hasWorkoutMetric } from '@/src/domain/rules/workoutMetricAvailability';

export type TemplateCompatibility = {
  compatible: boolean;
  missingRequiredMetrics: WorkoutMetric[];
  availableOptionalMetrics: WorkoutMetric[];
  unavailableOptionalMetrics: WorkoutMetric[];
  reason?: string;
};

export function evaluateTemplateCompatibility(
  template: TemplateDefinition,
  workout: Workout,
): TemplateCompatibility {
  if (!template.supportedActivityTypes.includes(workout.activityType))
    return {
      compatible: false,
      missingRequiredMetrics: [],
      availableOptionalMetrics: [],
      unavailableOptionalMetrics: [],
      reason: 'This template does not support this activity.',
    };
  const missingRequiredMetrics = template.requiredMetrics.filter(
    (metric) => !hasWorkoutMetric(workout, metric),
  );
  const availableOptionalMetrics = template.optionalMetrics.filter((metric) =>
    hasWorkoutMetric(workout, metric),
  );
  const unavailableOptionalMetrics = template.optionalMetrics.filter(
    (metric) => !hasWorkoutMetric(workout, metric),
  );
  return {
    compatible: missingRequiredMetrics.length === 0,
    missingRequiredMetrics,
    availableOptionalMetrics,
    unavailableOptionalMetrics,
    reason: missingRequiredMetrics.length
      ? `Missing ${missingRequiredMetrics.join(', ')}.`
      : undefined,
  };
}
