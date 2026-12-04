import { StyleSheet, Text, View } from 'react-native';

import type { RenderedTemplateModel } from '@/src/rendering/buildTemplateRenderModel';
import { colors, typography } from '@/src/design-system/theme';
import { RouteAnimationOverlay } from '@/src/features/video/RouteAnimationOverlay';
import type { RoutePoint } from '@/src/rendering/route/routeGeometry';

export function ExportSurface({
  model,
  animationTimeMs,
  routePoints,
}: {
  model: RenderedTemplateModel;
  animationTimeMs?: number;
  routePoints?: readonly RoutePoint[];
}) {
  const background = model.background.value.split('|')[0] ?? colors.primary;
  return (
    <View
      style={[
        styles.canvas,
        { backgroundColor: background, aspectRatio: model.canvasWidth / model.canvasHeight },
      ]}
    >
      {routePoints && animationTimeMs !== undefined && (
        <RouteAnimationOverlay
          color={model.accentColor ?? colors.warm}
          points={routePoints}
          progress={Math.min(1, animationTimeMs / 7_000)}
        />
      )}
      <View style={styles.inner}>
        {model.elements.map((element, index) => {
          const animationStyle =
            animationTimeMs === undefined
              ? null
              : (() => {
                  const progress = Math.min(1, Math.max(0, (animationTimeMs - index * 140) / 900));
                  const eased = 1 - (1 - progress) ** 2;
                  return {
                    opacity: 0.25 + eased * 0.75,
                    transform: [{ translateY: (1 - eased) * 18 }, { scale: 0.96 + eased * 0.04 }],
                  };
                })();
          return (
            <View
              key={element.id}
              style={[
                styles.element,
                animationStyle,
                {
                  left: `${(element.x / model.canvasWidth) * 100}%`,
                  top: `${(element.y / model.canvasHeight) * 100}%`,
                  width: `${(element.width / model.canvasWidth) * 100}%`,
                  height: `${(element.height / model.canvasHeight) * 100}%`,
                },
              ]}
            >
              <Text
                numberOfLines={2}
                style={[
                  element.styleToken === 'heroMetric'
                    ? styles.heroValue
                    : element.type === 'title'
                      ? styles.title
                      : element.type === 'activityLabel'
                        ? styles.label
                        : styles.metric,
                  element.type !== 'title' && model.accentColor
                    ? { color: model.accentColor }
                    : null,
                ]}
              >
                {element.value}
              </Text>
            </View>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  canvas: { overflow: 'hidden', width: '100%' },
  inner: { flex: 1, position: 'relative' },
  element: { justifyContent: 'center', position: 'absolute' },
  title: { color: colors.white, fontSize: 24, fontWeight: '800' },
  label: { color: colors.warm, fontSize: 12, fontWeight: '800', letterSpacing: 1 },
  heroValue: { color: colors.white, fontSize: 38, fontWeight: '800' },
  metric: { color: colors.white, fontSize: typography.secondary.fontSize, fontWeight: '700' },
});
