import type { ActivityType } from './workout';

export type ActivityMetadata = {
  label: string;
  icon: string;
  category: 'distance' | 'training' | 'mindfulness';
  distanceRelevant: boolean;
};

export const activityMetadata: Record<ActivityType, ActivityMetadata> = {
  running: { label: 'Running', icon: 'walk-outline', category: 'distance', distanceRelevant: true },
  walking: { label: 'Walking', icon: 'walk-outline', category: 'distance', distanceRelevant: true },
  cycling: {
    label: 'Cycling',
    icon: 'bicycle-outline',
    category: 'distance',
    distanceRelevant: true,
  },
  hiking: {
    label: 'Hiking',
    icon: 'trail-sign-outline',
    category: 'distance',
    distanceRelevant: true,
  },
  swimming: {
    label: 'Swimming',
    icon: 'water-outline',
    category: 'distance',
    distanceRelevant: true,
  },
  strength_training: {
    label: 'Strength Training',
    icon: 'barbell-outline',
    category: 'training',
    distanceRelevant: false,
  },
  functional_training: {
    label: 'Functional Training',
    icon: 'fitness-outline',
    category: 'training',
    distanceRelevant: false,
  },
  yoga: { label: 'Yoga', icon: 'body-outline', category: 'mindfulness', distanceRelevant: false },
  other: {
    label: 'Other',
    icon: 'ellipsis-horizontal-circle-outline',
    category: 'training',
    distanceRelevant: false,
  },
};
