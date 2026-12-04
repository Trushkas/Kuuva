import { StyleSheet, Text, View } from 'react-native';

import { colors, spacing, typography } from '@/src/design-system/theme';
import { projectRoute, simplifyRoute } from '@/src/rendering/route/routeGeometry';

type RoutePreviewProps = {
  points: readonly { latitude: number; longitude: number }[];
  pointCount?: number | null;
};

export function RoutePreview({ points, pointCount }: RoutePreviewProps) {
  const projected = projectRoute(simplifyRoute(points));
  return (
    <View accessibilityLabel="Workout route preview" style={styles.container}>
      <View style={styles.canvas}>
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
      </View>
      <Text style={styles.caption}>
        GPS route · {pointCount ?? points.length} points · start and finish shown
      </Text>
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
  caption: { color: colors.muted, fontSize: typography.caption.fontSize, marginTop: spacing.xs },
});
