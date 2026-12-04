import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';

import type {
  HealthDataSource,
  HealthPermissionRequestResult,
  HealthWorkoutPage,
  WorkoutQueryOptions,
} from './health-source-types';
import { HealthSourceError } from './health-source-types';

type NativeHealthKitModule = {
  isHealthDataAvailable(): Promise<boolean>;
  requestWorkoutReadAccess(): Promise<HealthPermissionRequestResult>;
  queryWorkouts(options: WorkoutQueryOptions): Promise<HealthWorkoutPage>;
};

const getNativeModule = (): NativeHealthKitModule | null => {
  if (Platform.OS !== 'ios') return null;
  try {
    return requireNativeModule<NativeHealthKitModule>('KUUVAHealthKit');
  } catch {
    return null;
  }
};

export const nativeHealthDataSource: HealthDataSource = {
  async getAvailability() {
    const nativeModule = getNativeModule();
    if (!nativeModule) return 'unsupported';
    try {
      return (await nativeModule.isHealthDataAvailable()) ? 'available' : 'unavailable';
    } catch {
      return 'unavailable';
    }
  },
  async requestWorkoutReadAccess() {
    const nativeModule = getNativeModule();
    if (!nativeModule) return { status: 'unavailable' };
    try {
      return await nativeModule.requestWorkoutReadAccess();
    } catch (error) {
      return {
        status: 'failed',
        code: 'HEALTHKIT_AUTHORIZATION_REQUEST_FAILED',
        message: error instanceof Error ? error.message : undefined,
      };
    }
  },
  async queryWorkouts(options) {
    const nativeModule = getNativeModule();
    if (!nativeModule) {
      throw new HealthSourceError('HEALTHKIT_UNAVAILABLE', 'Apple Health is not available.');
    }
    try {
      return await nativeModule.queryWorkouts(options);
    } catch (error) {
      throw new HealthSourceError(
        'HEALTHKIT_QUERY_FAILED',
        error instanceof Error ? error.message : 'Unable to read Apple Health workouts.',
      );
    }
  },
};
