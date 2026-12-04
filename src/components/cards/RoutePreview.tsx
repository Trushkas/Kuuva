import { useMemo, useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/src/design-system/theme';
import { projectRoute, routeBounds, simplifyRoute } from '@/src/rendering/route/routeGeometry';

type RoutePreviewProps = {
  points: readonly { latitude: number; longitude: number }[];
  pointCount?: number | null;
};

export function RoutePreview({ points, pointCount }: RoutePreviewProps) {
  const [size, setSize] = useState({ width: 0, height: 0 });
  const [fitVersion, setFitVersion] = useState(0);
  const simplified = useMemo(() => simplifyRoute(points), [points]);
  const projected = useMemo(
    () => projectRoute(simplified, fitVersion % 2 === 0 ? 0.08 : 0.12),
    [fitVersion, simplified],
  );
  const bounds = routeBounds(points);
  const canDrawMap = simplified.length >= 2 && projected.length >= 2;
  return (
    <View accessibilityLabel="Workout route preview" style={styles.container}>
      <View
        onLayout={(event) =>
          setSize({
            width: event.nativeEvent.layout.width,
            height: event.nativeEvent.layout.height,
          })
        }
        style={styles.canvas}
      >
        {canDrawMap && size.width > 0
          ? projected.slice(1).map((point, index) => {
              const previous = projected[index]!;
              const dx = (point.x - previous.x) * size.width;
              const dy = (point.y - previous.y) * size.height;
              const length = Math.hypot(dx, dy);
              return (
                <View
                  key={`segment-${index}`}
                  style={[
                    styles.segment,
                    {
                      left: ((point.x + previous.x) / 2) * size.width - length / 2,
                      top: ((point.y + previous.y) / 2) * size.height - 1.5,
                      transform: [{ rotate: `${Math.atan2(dy, dx)}rad` }],
                      width: length,
                    },
                  ]}
                />
              );
            })
          : null}
        {projected.map((point, index) => (
          <View
            key={`${point.x}-${point.y}-${index}`}
            style={[styles.point, { left: `${point.x * 100}%`, top: `${point.y * 100}%` }]}
          />
        ))}
        {projected.length > 0 ? (
          <View
            style={[
              styles.start,
              { left: `${projected[0]!.x * 100}%`, top: `${projected[0]!.y * 100}%` },
            ]}
          />
        ) : null}
        {projected.length > 1 ? (
          <View
            style={[
              styles.finish,
              {
                left: `${projected[projected.length - 1]!.x * 100}%`,
                top: `${projected[projected.length - 1]!.y * 100}%`,
              },
            ]}
          />
        ) : null}
        {!canDrawMap ? (
          <Text style={styles.empty}>Not enough valid GPS points to draw a route.</Text>
        ) : null}
      </View>
      <View style={styles.footer}>
        <Text style={styles.caption}>
          {bounds
            ? `Local vector route · ${pointCount ?? points.length} points`
            : 'Route unavailable'}
        </Text>
        {canDrawMap ? (
          <Pressable
            accessibilityLabel="Fit route to preview"
            accessibilityRole="button"
            onPress={() => setFitVersion((value) => value + 1)}
            style={styles.fitButton}
          >
            <Text style={styles.fitText}>Fit route</Text>
          </Pressable>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { marginTop: spacing.sm },
  canvas: {
    backgroundColor: colors.white,
    borderColor: colors.border,
    borderRadius: 14,
    borderWidth: 1,
    height: 150,
    overflow: 'hidden',
    position: 'relative',
  },
  point: {
    backgroundColor: colors.primary,
    borderRadius: 3,
    height: 6,
    marginLeft: -3,
    marginTop: -3,
    position: 'absolute',
    width: 6,
  },
  segment: { backgroundColor: colors.primary, height: 3, position: 'absolute' },
  start: {
    backgroundColor: colors.primaryDark,
    borderColor: colors.white,
    borderRadius: 7,
    borderWidth: 2,
    height: 14,
    marginLeft: -7,
    marginTop: -7,
    position: 'absolute',
    width: 14,
  },
  finish: {
    backgroundColor: colors.warm,
    borderColor: colors.white,
    borderRadius: 7,
    borderWidth: 2,
    height: 14,
    marginLeft: -7,
    marginTop: -7,
    position: 'absolute',
    width: 14,
  },
  empty: {
    color: colors.muted,
    fontSize: typography.caption.fontSize,
    left: 0,
    position: 'absolute',
    right: 0,
    textAlign: 'center',
    top: 64,
  },
  footer: {
    alignItems: 'center',
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: spacing.xs,
  },
  caption: { color: colors.muted, flex: 1, fontSize: typography.caption.fontSize },
  fitButton: { minHeight: 32, justifyContent: 'center', paddingHorizontal: spacing.sm },
  fitText: { color: colors.primary, fontSize: typography.caption.fontSize, fontWeight: '800' },
});
