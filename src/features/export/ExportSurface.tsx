import { StyleSheet, Text, View } from 'react-native';

import type { RenderedTemplateModel } from '@/src/rendering/buildTemplateRenderModel';
import { colors, typography } from '@/src/design-system/theme';

export function ExportSurface({ model }: { model: RenderedTemplateModel }) {
  const background = model.background.value.split('|')[0] ?? colors.primary;
  return (
    <View
      style={[
        styles.canvas,
        { backgroundColor: background, aspectRatio: model.canvasWidth / model.canvasHeight },
      ]}
    >
      <View style={styles.inner}>
        {model.elements.map((element) => (
          <View
            key={element.id}
            style={[
              styles.element,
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
                element.type !== 'title' && model.accentColor ? { color: model.accentColor } : null,
              ]}
            >
              {element.value}
            </Text>
          </View>
        ))}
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
