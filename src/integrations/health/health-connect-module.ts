import { Platform } from 'react-native';
import { requireNativeModule } from 'expo-modules-core';

import type {
  HealthDataSource,
  HealthPermissionRequestResult,
  HealthWorkoutPage,
  WorkoutQueryOptions,
} from './health-source-types';
import { HealthSourceError } from './health-source-types';

type NativeHealthConnectModule = {
  getAvailability(): Promise<'available' | 'unavailable' | 'update_required' | 'unsupported'>;
  requestWorkoutReadAccess(): Promise<HealthPermissionRequestResult>;
  queryWorkouts(options: WorkoutQueryOptions): Promise<HealthWorkoutPage>;
};

const getNativeModule = (): NativeHealthConnectModule | null => {
  if (Platform.OS !== 'android') return null;
  try {
    return requireNativeModule<NativeHealthConnectModule>('KUUVAHealthConnect');
  } catch {
    return null;
  }
};

export const healthConnectDataSource: HealthDataSource = {
  async getAvailability() {
    return (await getNativeModule()?.getAvailability()) ?? 'unsupported';
  },
  async requestWorkoutReadAccess() {
    const nativeModule = getNativeModule();
    if (!nativeModule) return { status: 'unavailable' };
    return nativeModule.requestWorkoutReadAccess();
  },
  async queryWorkouts(options) {
    const nativeModule = getNativeModule();
    if (!nativeModule) {
      throw new HealthSourceError('HEALTH_CONNECT_UNAVAILABLE', 'Health Connect is unavailable.');
    }
    return nativeModule.queryWorkouts(options);
  },
};
