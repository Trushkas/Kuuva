import { StyleSheet, View } from 'react-native';

import {
  projectRoute,
  routeProgress,
  simplifyRoute,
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
  const displayPoints = simplifyRoute(points, 0.00005);
  const projected = projectRoute(displayPoints);
  if (projected.length < 2) return null;
  const visibleCount = Math.max(
    2,
    Math.ceil(projected.length * Math.min(1, Math.max(0, progress))),
  );
  const visible = projected.slice(0, visibleCount);
  const marker = routeProgress(displayPoints, progress);
  const markerProjected = marker ? (projectRoute([...displayPoints, marker]).at(-1) ?? null) : null;

  return (
    <View pointerEvents="none" style={[StyleSheet.absoluteFill, styles.frame]}>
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
  frame: {
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    borderColor: 'rgba(112, 81, 185, 0.16)',
    borderRadius: 28,
    borderWidth: 1,
    bottom: '7%',
    left: '6%',
    overflow: 'hidden',
    right: '6%',
    top: '50%',
  },
  route: {
    borderRadius: 999,
    height: 3,
    marginLeft: -1,
    opacity: 0.78,
    position: 'absolute',
    transformOrigin: 'left center',
  },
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
