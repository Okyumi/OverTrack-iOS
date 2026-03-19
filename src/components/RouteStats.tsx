import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import type { Route } from "@/types/schema";

interface RouteStatsProps {
  route: Route;
}

function StatItem({
  label,
  value,
  highlight,
}: {
  label: string;
  value: string;
  highlight?: boolean;
}) {
  const colors = useColors();
  return (
    <View style={styles.statItem}>
      <Text
        style={[
          styles.statValue,
          {
            color: highlight ? Colors.magenta : colors.text,
          },
        ]}
      >
        {value}
      </Text>
      <Text style={[styles.statLabel, { color: colors.textMuted }]}>
        {label}
      </Text>
    </View>
  );
}

export default function RouteStats({ route }: RouteStatsProps) {
  const colors = useColors();

  const formatDuration = (hours: number) => {
    const days = Math.floor(hours / 24);
    const h = Math.round(hours % 24);
    if (days > 0) return `${days}d ${h}h`;
    return `${Math.round(hours)}h`;
  };

  const formatDistance = (km: number) => {
    if (km >= 1000) return `${(km / 1000).toFixed(1)}k`;
    return `${Math.round(km)}`;
  };

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
        },
      ]}
    >
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        <StatItem label="LEGS" value={String(route.totalLegs)} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatItem label="COUNTRIES" value={String(route.totalCountries)} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatItem label="KM" value={formatDistance(route.totalDistanceKm)} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatItem label="DURATION" value={formatDuration(route.totalDurationHours)} />
        <View style={[styles.divider, { backgroundColor: colors.border }]} />
        <StatItem
          label="CO₂ SAVED"
          value={`${Math.round(route.co2SavedKg / 1000 * 10) / 10}t`}
          highlight
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderTopWidth: 1,
    paddingVertical: 12,
  },
  scrollContent: {
    paddingHorizontal: 16,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  statItem: {
    alignItems: "center",
    minWidth: 48,
  },
  statValue: {
    fontFamily: "Inter_900Black",
    fontSize: 16,
    letterSpacing: -0.5,
  },
  statLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 2,
    textTransform: "uppercase",
  },
  divider: {
    width: 1,
    height: 28,
  },
});
