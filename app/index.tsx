import { Redirect } from 'expo-router';
import { useEffect, useState } from 'react';

import { readAppState } from '@/src/storage/appStorage';

export default function Index() {
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState<boolean | null>(null);

  useEffect(() => {
    readAppState().then((state) => setHasCompletedOnboarding(state.hasCompletedOnboarding));
  }, []);

  if (hasCompletedOnboarding === null) return null;

  return <Redirect href={hasCompletedOnboarding ? '/(tabs)/home' : '/(onboarding)/welcome'} />;
}
