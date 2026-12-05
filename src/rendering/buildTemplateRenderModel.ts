import type { CreationCustomization } from '@/src/domain/models/creationProject';
import type { TemplateDefinition, WorkoutMetric } from '@/src/domain/models/template';
import type { Workout } from '@/src/domain/models/workout';
import { evaluateTemplateCompatibility } from '@/src/domain/rules/templateCompatibility';
import {
  formatDistance,
  formatDuration,
  formatElevation,
  formatEnergy,
  formatHeartRate,
  formatPace,
  formatSpeed,
  formatWorkoutDate,
  getWorkoutDisplayTitle,
} from '@/src/utils/workoutFormat';

export type RenderedTemplateElement = {
  id: string;
  type: string;
  metric?: WorkoutMetric;
  value?: string;
  label?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  styleToken: string;
};
export type RenderedTemplateModel = {
  templateId: string;
  aspectRatio: TemplateDefinition['aspectRatio'];
  canvasWidth: number;
  canvasHeight: number;
  background: TemplateDefinition['background'];
  accentColor: string | null;
  elements: RenderedTemplateElement[];
};

function metricValue(workout: Workout, metric: WorkoutMetric): string {
  if (metric === 'duration') return formatDuration(workout.durationSeconds);
  if (metric === 'distance') return formatDistance(workout.distanceMeters);
  if (metric === 'pace')
    return formatPace(
      workout.averagePaceSecondsPerKm ??
        (workout.distanceMeters ? workout.durationSeconds / (workout.distanceMeters / 1000) : null),
    );
  if (metric === 'speed')
    return formatSpeed(
      workout.averageSpeedMetersPerSecond ??
        (workout.distanceMeters ? workout.distanceMeters / workout.durationSeconds : null),
    );
  if (metric === 'activeEnergy') return formatEnergy(workout.activeEnergyKcal);
  if (metric === 'totalEnergy') return formatEnergy(workout.totalEnergyKcal);
  if (metric === 'averageHeartRate') return formatHeartRate(workout.averageHeartRateBpm);
  if (metric === 'maxHeartRate') return formatHeartRate(workout.maxHeartRateBpm);
  return formatElevation(workout.elevationGainMeters);
}

export function buildTemplateRenderModel({
  workout,
  template,
  customization,
  titleOverride,
}: {
  workout: Workout;
  template: TemplateDefinition;
  customization: CreationCustomization;
  titleOverride?: string | null;
}): RenderedTemplateModel {
  const compatibility = evaluateTemplateCompatibility(template, workout);
  if (!compatibility.compatible)
    throw new Error(compatibility.reason ?? 'Template is not compatible with workout');
  const visible = new Set(customization.visibleMetrics);
  const elements = template.layout.elements.flatMap((element) => {
    if (
      element.type === 'metric' &&
      (!visible.has(element.metric) ||
        (!compatibility.availableOptionalMetrics.includes(element.metric) &&
          !template.requiredMetrics.includes(element.metric)))
    )
      return [];
    if (element.type === 'title' && !customization.titleVisible) return [];
    if (element.type === 'activityLabel' && !customization.activityLabelVisible) return [];
    return [
      {
        ...element,
        ...(element.type === 'metric'
          ? { value: metricValue(workout, element.metric) }
          : element.type === 'title'
            ? { value: titleOverride ?? getWorkoutDisplayTitle(workout) }
            : element.type === 'activityLabel'
              ? { value: formatWorkoutDate(workout.startDate) }
              : {}),
      },
    ];
  });
  return {
    templateId: template.id,
    aspectRatio: template.aspectRatio,
    canvasWidth: template.canvasWidth,
    canvasHeight: template.canvasHeight,
    background: customization.backgroundOverride
      ? { type: 'solid', value: customization.backgroundOverride }
      : template.background,
    accentColor: customization.accentColor ?? null,
    elements,
  };
}
