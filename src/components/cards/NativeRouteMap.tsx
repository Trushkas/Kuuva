import { useMemo } from 'react';
import { Ionicons } from '@expo/vector-icons';
import { StyleSheet, Text, View } from 'react-native';
import MapView, { Marker, Polyline, type Region } from 'react-native-maps';

import { colors, radii } from '@/src/design-system/theme';

type MapPoint = { latitude: number; longitude: number };

export function NativeRouteMap({ points }: { points: readonly MapPoint[] }) {
  const region = useMemo<Region | null>(() => {
    if (points.length < 2) return null;
    const latitudes = points.map((point) => point.latitude);
    const longitudes = points.map((point) => point.longitude);
    const minLatitude = Math.min(...latitudes);
    const maxLatitude = Math.max(...latitudes);
    const minLongitude = Math.min(...longitudes);
    const maxLongitude = Math.max(...longitudes);
    return {
      latitude: (minLatitude + maxLatitude) / 2,
      longitude: (minLongitude + maxLongitude) / 2,
      latitudeDelta: Math.max(maxLatitude - minLatitude, 0.002) * 1.35,
      longitudeDelta: Math.max(maxLongitude - minLongitude, 0.002) * 1.35,
    };
  }, [points]);

  if (!region) return null;
  return (
    <View accessibilityLabel="Workout route map" style={styles.container}>
      <MapView
        initialRegion={region}
        mapType="standard"
        style={StyleSheet.absoluteFill}
        toolbarEnabled={false}
        zoomControlEnabled={false}
        zoomEnabled
      >
        <Polyline coordinates={[...points]} geodesic strokeColor={colors.primary} strokeWidth={4} />
        <Marker coordinate={points[0]!} pinColor="#33C759" title="Start" />
        <Marker
          coordinate={points[points.length - 1]!}
          pinColor={colors.primaryDark}
          title="Finish"
        />
      </MapView>
      <View pointerEvents="none" style={styles.badge}>
        <Ionicons color={colors.ink} name="expand-outline" size={20} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surfaceTint,
    borderRadius: radii.lg,
    height: 210,
    marginTop: 18,
    overflow: 'hidden',
  },
  badge: {
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.9)',
    borderRadius: 12,
    height: 42,
    justifyContent: 'center',
    position: 'absolute',
    right: 12,
    top: 12,
    width: 42,
  },
});
