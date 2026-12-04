export type RoutePoint = { latitude: number; longitude: number; elapsedMs?: number | null };
export type RenderPoint = { x: number; y: number };

export type RouteBounds = {
  minLatitude: number;
  maxLatitude: number;
  minLongitude: number;
  maxLongitude: number;
};

export function validateRoute(points: readonly RoutePoint[]) {
  return points.filter(
    (point) =>
      Number.isFinite(point.latitude) &&
      point.latitude >= -90 &&
      point.latitude <= 90 &&
      Number.isFinite(point.longitude) &&
      point.longitude >= -180 &&
      point.longitude <= 180,
  );
}

function squaredDistance(point: RoutePoint, start: RoutePoint, end: RoutePoint) {
  const x = point.longitude;
  const y = point.latitude;
  const dx = end.longitude - start.longitude;
  const dy = end.latitude - start.latitude;
  if (dx === 0 && dy === 0) return (x - start.longitude) ** 2 + (y - start.latitude) ** 2;
  const t = Math.max(
    0,
    Math.min(1, ((x - start.longitude) * dx + (y - start.latitude) * dy) / (dx * dx + dy * dy)),
  );
  return (x - (start.longitude + t * dx)) ** 2 + (y - (start.latitude + t * dy)) ** 2;
}

function simplifySegment(points: readonly RoutePoint[], tolerance: number): RoutePoint[] {
  if (points.length <= 2) return [...points];
  let maxDistance = tolerance ** 2;
  let split = -1;
  for (let index = 1; index < points.length - 1; index += 1) {
    const distance = squaredDistance(points[index]!, points[0]!, points[points.length - 1]!);
    if (distance > maxDistance) {
      split = index;
      maxDistance = distance;
    }
  }
  if (split < 0) return [points[0]!, points[points.length - 1]!];
  return [
    ...simplifySegment(points.slice(0, split + 1), tolerance).slice(0, -1),
    ...simplifySegment(points.slice(split), tolerance),
  ];
}

export function simplifyRoute(points: readonly RoutePoint[], tolerance = 0.00001) {
  return simplifySegment(validateRoute(points), tolerance);
}

export function routeBounds(points: readonly RoutePoint[]): RouteBounds | null {
  const valid = validateRoute(points);
  if (valid.length === 0) return null;
  return {
    minLatitude: Math.min(...valid.map((point) => point.latitude)),
    maxLatitude: Math.max(...valid.map((point) => point.latitude)),
    minLongitude: Math.min(...valid.map((point) => point.longitude)),
    maxLongitude: Math.max(...valid.map((point) => point.longitude)),
  };
}

export function routeDistanceMeters(points: readonly RoutePoint[]) {
  const valid = validateRoute(points);
  return valid.slice(1).reduce((total, point, index) => {
    const previous = valid[index]!;
    const latitude1 = (previous.latitude * Math.PI) / 180;
    const latitude2 = (point.latitude * Math.PI) / 180;
    const deltaLatitude = latitude2 - latitude1;
    const deltaLongitude = ((point.longitude - previous.longitude) * Math.PI) / 180;
    const a =
      Math.sin(deltaLatitude / 2) ** 2 +
      Math.cos(latitude1) * Math.cos(latitude2) * Math.sin(deltaLongitude / 2) ** 2;
    return total + 6_371_000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }, 0);
}

export function projectRoute(points: readonly RoutePoint[], padding = 0.08): RenderPoint[] {
  const valid = validateRoute(points);
  if (valid.length === 0) return [];
  const longitudes = valid.reduce<number[]>((result, point, index) => {
    if (index === 0) return [point.longitude];
    const previous = result[index - 1]!;
    let longitude = point.longitude;
    while (longitude - previous > 180) longitude -= 360;
    while (longitude - previous < -180) longitude += 360;
    result.push(longitude);
    return result;
  }, []);
  const latitudes = valid.map((point) => point.latitude);
  const minX = Math.min(...longitudes);
  const maxX = Math.max(...longitudes);
  const minY = Math.min(...latitudes);
  const maxY = Math.max(...latitudes);
  const width = Math.max(maxX - minX, 0.000001);
  const height = Math.max(maxY - minY, 0.000001);
  const scale = 1 - padding * 2;
  return valid.map((point, index) => ({
    x: padding + ((longitudes[index]! - minX) / width) * scale,
    y: 1 - padding - ((point.latitude - minY) / height) * scale,
  }));
}

export function routeProgress(points: readonly RoutePoint[], progress: number) {
  const valid = validateRoute(points);
  if (valid.length < 2) return valid[0] ?? null;
  const target = Math.min(1, Math.max(0, progress));
  const lengths = valid.slice(1).map((point, index) => {
    const previous = valid[index]!;
    return Math.hypot(point.latitude - previous.latitude, point.longitude - previous.longitude);
  });
  const total = lengths.reduce((sum, length) => sum + length, 0);
  let remaining = total * target;
  for (let index = 0; index < lengths.length; index += 1) {
    const segmentLength = lengths[index]!;
    if (remaining <= segmentLength) {
      const ratio = segmentLength === 0 ? 0 : remaining / segmentLength;
      return {
        latitude:
          valid[index]!.latitude + (valid[index + 1]!.latitude - valid[index]!.latitude) * ratio,
        longitude:
          valid[index]!.longitude + (valid[index + 1]!.longitude - valid[index]!.longitude) * ratio,
      };
    }
    remaining -= segmentLength;
  }
  return valid[valid.length - 1];
}
