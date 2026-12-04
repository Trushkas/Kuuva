import { StyleSheet, View } from 'react-native';

import {
  projectRoute,
  routeProgress,
  type RoutePoint,
  type RenderPoint,
} from '@/src/rendering/route/routeGeometry';

function segmentStyle(start: RenderPoint, end: RenderPoint) {
  const dx = end.x - start.x;
  const dy = end.y - start.y;
  return {
    left: `${start.x * 100}%` as `${number}%`,
    top: `${start.y * 100}%` as `${number}%`,
    width: `${Math.hypot(dx, dy) * 100}%` as `${number}%`,
    transform: [{ rotate: `${(Math.atan2(dy, dx) * 180) / Math.PI}deg` }],
  };
}

export function RouteAnimationOverlay({
  points,
  progress,
  color,
}: {
  points: readonly RoutePoint[];
  progress: number;
  color: string;
}) {
  const projected = projectRoute(points);
  if (projected.length < 2) return null;
  const visibleCount = Math.max(
    2,
    Math.ceil(projected.length * Math.min(1, Math.max(0, progress))),
  );
  const visible = projected.slice(0, visibleCount);
  const marker = routeProgress(points, progress);
  const markerProjected = marker ? (projectRoute([...points, marker]).at(-1) ?? null) : null;

  return (
    <View pointerEvents="none" style={StyleSheet.absoluteFill}>
      {visible.slice(1).map((point, index) => (
        <View
          key={`${index}-${point.x}-${point.y}`}
          style={[styles.route, segmentStyle(visible[index]!, point), { backgroundColor: color }]}
        />
      ))}
      {markerProjected && (
        <View
          style={[
            styles.marker,
            {
              backgroundColor: color,
              left: `${markerProjected.x * 100}%`,
              top: `${markerProjected.y * 100}%`,
            },
          ]}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  route: { height: 3, position: 'absolute', transformOrigin: 'left center' },
  marker: {
    borderColor: '#FFFFFF',
    borderRadius: 9,
    borderWidth: 2,
    height: 18,
    marginLeft: -9,
    marginTop: -9,
    position: 'absolute',
    width: 18,
  },
});
