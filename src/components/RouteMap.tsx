import React, { useMemo, useRef, useEffect } from "react";
import {
  View,
  StyleSheet,
  Platform,
} from "react-native";
import MapView, {
  Polyline,
  Marker,
  Region,
  PROVIDER_DEFAULT,
} from "react-native-maps";
import { useTheme } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { TRANSPORT_COLOR } from "./TransportIcon";
import type { RouteLeg } from "@/types/schema";

// Dark map style for Apple Maps / Google Maps
const DARK_MAP_STYLE = [
  { elementType: "geometry", stylers: [{ color: "#0a0a0a" }] },
  { elementType: "labels.text.fill", stylers: [{ color: "#555555" }] },
  { elementType: "labels.text.stroke", stylers: [{ color: "#000000" }] },
  {
    featureType: "administrative",
    elementType: "geometry",
    stylers: [{ color: "#1a1a1a" }],
  },
  {
    featureType: "administrative.country",
    elementType: "labels.text.fill",
    stylers: [{ color: "#888888" }],
  },
  {
    featureType: "landscape",
    stylers: [{ color: "#0f0f0f" }],
  },
  {
    featureType: "road",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "transit",
    stylers: [{ visibility: "off" }],
  },
  {
    featureType: "water",
    elementType: "geometry",
    stylers: [{ color: "#050D18" }],
  },
  {
    featureType: "poi",
    stylers: [{ visibility: "off" }],
  },
];

interface RouteMapProps {
  legs: RouteLeg[];
  selectedLeg: number | null;
  onLegSelect: (legId: number | null) => void;
}

function computeRegion(legs: RouteLeg[]): Region {
  if (legs.length === 0) {
    return {
      latitude: 20,
      longitude: 0,
      latitudeDelta: 100,
      longitudeDelta: 160,
    };
  }

  const lats = legs.flatMap((l) => [l.fromLat, l.toLat]);
  const lngs = legs.flatMap((l) => [l.fromLng, l.toLng]);

  const minLat = Math.min(...lats);
  const maxLat = Math.max(...lats);
  const minLng = Math.min(...lngs);
  const maxLng = Math.max(...lngs);

  const paddingFactor = 0.15;
  const latDelta = (maxLat - minLat) * (1 + paddingFactor) + 8;
  const lngDelta = (maxLng - minLng) * (1 + paddingFactor) + 8;

  return {
    latitude: (minLat + maxLat) / 2,
    longitude: (minLng + maxLng) / 2,
    latitudeDelta: Math.max(latDelta, 10),
    longitudeDelta: Math.max(lngDelta, 10),
  };
}

export default function RouteMap({ legs, selectedLeg, onLegSelect }: RouteMapProps) {
  const { isDark } = useTheme();
  const mapRef = useRef<MapView>(null);

  const region = useMemo(() => computeRegion(legs), [legs]);

  // Fit map to legs when they change
  useEffect(() => {
    if (legs.length === 0 || !mapRef.current) return;
    const coords = legs.flatMap((l) => [
      { latitude: l.fromLat, longitude: l.fromLng },
      { latitude: l.toLat, longitude: l.toLng },
    ]);
    mapRef.current.fitToCoordinates(coords, {
      edgePadding: { top: 40, right: 40, bottom: 40, left: 40 },
      animated: true,
    });
  }, [legs]);

  // Pan to selected leg
  useEffect(() => {
    if (selectedLeg === null || !mapRef.current) return;
    const leg = legs.find((l) => l.id === selectedLeg);
    if (!leg) return;
    mapRef.current.animateToRegion(
      {
        latitude: (leg.fromLat + leg.toLat) / 2,
        longitude: (leg.fromLng + leg.toLng) / 2,
        latitudeDelta: Math.abs(leg.fromLat - leg.toLat) * 2 + 5,
        longitudeDelta: Math.abs(leg.fromLng - leg.toLng) * 2 + 5,
      },
      500
    );
  }, [selectedLeg, legs]);

  // Collect unique city stops for markers
  const cityMarkers = useMemo(() => {
    const map = new Map<string, { lat: number; lng: number; label: string }>();
    legs.forEach((leg) => {
      if (!map.has(leg.fromCity)) {
        map.set(leg.fromCity, { lat: leg.fromLat, lng: leg.fromLng, label: leg.fromCity });
      }
      if (!map.has(leg.toCity)) {
        map.set(leg.toCity, { lat: leg.toLat, lng: leg.toLng, label: leg.toCity });
      }
    });
    return Array.from(map.values());
  }, [legs]);

  return (
    <View style={styles.container}>
      <MapView
        ref={mapRef}
        style={styles.map}
        provider={PROVIDER_DEFAULT}
        initialRegion={region}
        userInterfaceStyle={isDark ? "dark" : "light"}
        customMapStyle={isDark ? DARK_MAP_STYLE : []}
        showsCompass={false}
        showsScale={false}
        showsTraffic={false}
        showsBuildings={false}
        showsPointsOfInterest={false}
        onPress={() => onLegSelect(null)}
      >
        {/* Route polylines — one per leg */}
        {legs.map((leg) => {
          const isSelected = selectedLeg === leg.id;
          const color = isSelected ? Colors.magenta : TRANSPORT_COLOR[leg.transportType];
          return (
            <Polyline
              key={leg.id}
              coordinates={[
                { latitude: leg.fromLat, longitude: leg.fromLng },
                { latitude: leg.toLat, longitude: leg.toLng },
              ]}
              strokeColor={color}
              strokeWidth={isSelected ? 4 : 2.5}
              lineDashPattern={leg.transportType === "ferry" || leg.transportType === "cruise" ? [8, 4] : undefined}
              tappable
              onPress={() => onLegSelect(leg.id === selectedLeg ? null : leg.id)}
            />
          );
        })}

        {/* City markers */}
        {cityMarkers.map((city) => (
          <Marker
            key={city.label}
            coordinate={{ latitude: city.lat, longitude: city.lng }}
            anchor={{ x: 0.5, y: 0.5 }}
          >
            <View style={styles.markerOuter}>
              <View style={styles.markerInner} />
            </View>
          </Marker>
        ))}
      </MapView>

      {/* Transport legend */}
      {legs.length > 0 && (
        <View style={[styles.legend, { backgroundColor: isDark ? "rgba(0,0,0,0.85)" : "rgba(255,255,255,0.92)" }]}>
          {(["train", "bus", "ferry", "cruise"] as const).map((type) => {
            const hasType = legs.some((l) => l.transportType === type);
            if (!hasType) return null;
            return (
              <View key={type} style={styles.legendItem}>
                <View style={[styles.legendDot, { backgroundColor: TRANSPORT_COLOR[type] }]} />
              </View>
            );
          })}
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  markerOuter: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: Colors.magenta,
    borderWidth: 2,
    borderColor: Colors.white,
    alignItems: "center",
    justifyContent: "center",
  },
  markerInner: {
    width: 4,
    height: 4,
    borderRadius: 2,
    backgroundColor: Colors.white,
  },
  legend: {
    position: "absolute",
    bottom: 16,
    left: 16,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 6,
    gap: 8,
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  legendDot: {
    width: 8,
    height: 8,
    borderRadius: 0,
  },
});
