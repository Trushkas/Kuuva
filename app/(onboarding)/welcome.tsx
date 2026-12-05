import { router } from 'expo-router';
import { useState } from 'react';
import { Image, Pressable, StyleSheet, Text, View } from 'react-native';

import { PrimaryButton } from '@/src/components/buttons/PrimaryButton';
import { Screen } from '@/src/components/layout/Screen';
import { colors, spacing, typography } from '@/src/design-system/theme';

export default function WelcomeScreen() {
  const [slide, setSlide] = useState(0);
  const slides = [
    [
      'CREATE FITNESS STORIES',
      'Create your fitness story.',
      'Turn the workouts you already complete into beautiful graphics worth sharing.',
    ],
    [
      'PRIVATE BY DESIGN',
      'Your data stays yours.',
      'Connect Apple Health or Health Connect when you are ready. Mostra reads workout data locally.',
    ],
    [
      'MAKE IT YOURS',
      'From workout to story.',
      'Choose a visual template, tune the details, and make every effort feel memorable.',
    ],
  ] as const;
  const current = slides[Math.min(slide, slides.length - 1)]!;
  return (
    <Screen contentContainerStyle={styles.container}>
      <View style={styles.hero}>
        <Image
          accessibilityLabel="Winding Road K logo"
          source={require('../../assets/brand/mostra-route-logo.png')}
          style={styles.logo}
        />
        <Text style={styles.wordmark}>MOSTRA</Text>
        <Text style={styles.eyebrow}>{current[0]}</Text>
        <Text style={styles.title}>{current[1]}</Text>
        <Text style={styles.body}>{current[2]}</Text>
        <View
          accessibilityLabel={`Onboarding page ${slide + 1} of ${slides.length}`}
          style={styles.dots}
        >
          {slides.map((_, index) => (
            <Pressable
              accessibilityLabel={`Go to onboarding page ${index + 1}`}
              accessibilityRole="button"
              key={index}
              onPress={() => setSlide(index)}
              style={[styles.dot, index === slide && styles.activeDot]}
            />
          ))}
        </View>
      </View>
      <View style={styles.footer}>
        <PrimaryButton
          label={slide === slides.length - 1 ? 'Get started' : 'Next'}
          onPress={() =>
            slide === slides.length - 1
              ? router.push('/(onboarding)/connect-source')
              : setSlide((value) => value + 1)
          }
          accessibilityHint={
            slide === slides.length - 1
              ? 'Open data connection options'
              : 'Show the next introduction'
          }
        />
        {slide < slides.length - 1 ? (
          <Pressable
            accessibilityRole="button"
            onPress={() => router.push('/(onboarding)/connect-source')}
            style={styles.skip}
          >
            <Text style={styles.skipText}>Skip</Text>
          </Pressable>
        ) : null}
        <Text style={styles.note}>
          No account required. You can continue without connecting data.
        </Text>
      </View>
    </Screen>
  );
}

const styles = StyleSheet.create({
  container: { justifyContent: 'space-between', paddingBottom: spacing.xl, paddingTop: spacing.xl },
  hero: {
    alignItems: 'center',
    alignSelf: 'center',
    flex: 1,
    justifyContent: 'center',
    maxWidth: 420,
  },
  logo: {
    height: 112,
    marginBottom: spacing.lg,
    width: 112,
  },
  wordmark: { color: colors.ink, fontSize: 18, fontWeight: '800', letterSpacing: 5 },
  eyebrow: {
    color: colors.primary,
    fontSize: typography.caption.fontSize,
    fontWeight: '700',
    letterSpacing: 1.4,
    marginTop: spacing.xxl,
  },
  title: {
    color: colors.ink,
    fontSize: typography.display.fontSize,
    fontWeight: '800',
    lineHeight: 48,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  body: {
    color: colors.muted,
    fontSize: typography.body.fontSize,
    lineHeight: 25,
    marginTop: spacing.md,
    textAlign: 'center',
  },
  dots: { flexDirection: 'row', gap: spacing.xs, marginTop: spacing.xl },
  dot: { backgroundColor: colors.border, borderRadius: 4, height: 8, width: 8 },
  activeDot: { backgroundColor: colors.primary, width: 24 },
  footer: { gap: spacing.md },
  skip: { alignItems: 'center', minHeight: 44, justifyContent: 'center' },
  skipText: { color: colors.muted, fontSize: typography.secondary.fontSize, fontWeight: '700' },
  note: {
    color: colors.subtle,
    fontSize: typography.caption.fontSize,
    lineHeight: 18,
    textAlign: 'center',
  },
});
