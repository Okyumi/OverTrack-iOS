import React, { useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
  Animated,
} from "react-native";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { TRANSPORT_COLOR, TRANSPORT_LABEL } from "./TransportIcon";
import type { RouteLeg, Operator } from "@/types/schema";

const CONFIDENCE_CONFIG = {
  verified: { color: "#10B981", label: "Verified" },
  likely: { color: "#F59E0B", label: "Likely" },
  unverified: { color: "#EF4444", label: "Unverified" },
} as const;

function formatDuration(hours: number): string {
  if (hours < 1) return `${Math.round(hours * 60)}min`;
  if (hours >= 24) {
    const d = Math.floor(hours / 24);
    const h = Math.round(hours % 24);
    return h > 0 ? `${d}d ${h}h` : `${d}d`;
  }
  return `${Math.round(hours)}h`;
}

interface LegItemProps {
  leg: RouteLeg;
  operator: Operator | null;
  isSelected: boolean;
  isExpanded: boolean;
  onPress: () => void;
  showCountryHeader?: boolean;
  isBorderCrossing?: boolean;
}

export default function LegItem({
  leg,
  operator,
  isSelected,
  isExpanded,
  onPress,
  showCountryHeader = false,
  isBorderCrossing = false,
}: LegItemProps) {
  const colors = useColors();
  const transportColor = TRANSPORT_COLOR[leg.transportType];
  const conf = CONFIDENCE_CONFIG[leg.confidence];

  const handleBooking = useCallback(() => {
    if (operator?.bookingUrl) {
      Linking.openURL(operator.bookingUrl).catch(() => {});
    }
  }, [operator]);

  return (
    <View>
      {/* Country separator */}
      {showCountryHeader && (
        <View style={[styles.countrySeparator, { borderColor: colors.border }]}>
          <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
          <Text style={[styles.countryLabel, { color: colors.textMuted }]}>
            {leg.fromCountry.toUpperCase()}
          </Text>
          <View style={[styles.separatorLine, { backgroundColor: colors.border }]} />
        </View>
      )}

      <TouchableOpacity
        onPress={onPress}
        activeOpacity={0.7}
        style={[
          styles.container,
          {
            borderLeftColor: isSelected ? Colors.magenta : transportColor,
            backgroundColor: isSelected ? colors.selectedBackground : "transparent",
            borderBottomColor: colors.border,
          },
        ]}
      >
        {/* Main row */}
        <View style={styles.mainRow}>
          {/* Transport icon box */}
          <View style={[styles.iconBox, { borderColor: colors.borderStrong }]}>
            <Text style={styles.iconEmoji}>
              {leg.transportType === "train"
                ? "🚂"
                : leg.transportType === "bus"
                ? "🚌"
                : leg.transportType === "ferry"
                ? "⛴"
                : "🛳"}
            </Text>
          </View>

          {/* City names + operator */}
          <View style={styles.info}>
            <View style={styles.citiesRow}>
              <Text
                style={[styles.cityName, { color: colors.text }]}
                numberOfLines={1}
              >
                {leg.fromCity}
              </Text>
              <Text style={[styles.arrow, { color: colors.textMuted }]}>→</Text>
              <Text
                style={[styles.cityName, { color: colors.text }]}
                numberOfLines={1}
              >
                {leg.toCity}
              </Text>
            </View>
            <View style={styles.metaRow}>
              {operator && (
                <Text
                  style={[styles.operatorName, { color: colors.textSecondary }]}
                  numberOfLines={1}
                >
                  {operator.name}
                </Text>
              )}
              <Text style={[styles.duration, { color: colors.textSecondary }]}>
                {formatDuration(leg.durationHours)}
              </Text>
            </View>
          </View>

          {/* Confidence + chevron */}
          <View style={styles.rightBlock}>
            <View
              style={[styles.confidenceDot, { backgroundColor: conf.color }]}
            />
            <Text style={[styles.chevron, { color: colors.textMuted }]}>
              {isExpanded ? "▼" : "▶"}
            </Text>
          </View>
        </View>

        {/* Expanded details */}
        {isExpanded && (
          <View
            style={[
              styles.expandedBlock,
              { borderTopColor: colors.border },
            ]}
          >
            {/* Badges row */}
            <View style={styles.badgesRow}>
              <View style={[styles.badge, { borderColor: conf.color }]}>
                <Text style={[styles.badgeText, { color: conf.color }]}>
                  {conf.label.toUpperCase()}
                </Text>
              </View>
              <View style={[styles.badge, { borderColor: transportColor }]}>
                <Text style={[styles.badgeText, { color: transportColor }]}>
                  {TRANSPORT_LABEL[leg.transportType].toUpperCase()}
                </Text>
              </View>
              <Text style={[styles.distanceText, { color: colors.textSecondary }]}>
                {leg.distanceKm.toLocaleString()} km
              </Text>
            </View>

            {/* Notes */}
            {leg.notes ? (
              <Text style={[styles.notes, { color: colors.textSecondary }]}>
                {leg.notes}
              </Text>
            ) : null}

            {/* Border crossing notes */}
            {isBorderCrossing && leg.borderCrossingNotes ? (
              <View
                style={[
                  styles.alertBox,
                  { borderLeftColor: Colors.magenta, backgroundColor: colors.surfaceElevated },
                ]}
              >
                <Text style={styles.alertIcon}>⚠</Text>
                <Text style={[styles.alertText, { color: colors.text }]}>
                  {leg.borderCrossingNotes}
                </Text>
              </View>
            ) : null}

            {/* Visa notes */}
            {leg.visaNotes ? (
              <View
                style={[
                  styles.alertBox,
                  { borderLeftColor: Colors.magenta, backgroundColor: colors.surfaceElevated },
                ]}
              >
                <Text style={styles.alertIcon}>🛂</Text>
                <Text style={[styles.alertText, { color: colors.text }]}>
                  {leg.visaNotes}
                </Text>
              </View>
            ) : null}

            {/* Booking link */}
            {operator?.bookingUrl ? (
              <TouchableOpacity onPress={handleBooking} activeOpacity={0.7}>
                <Text style={styles.bookingLink}>
                  Book via {operator.name} →
                </Text>
              </TouchableOpacity>
            ) : null}
          </View>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  countrySeparator: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 8,
    gap: 10,
  },
  separatorLine: {
    flex: 1,
    height: 1,
  },
  countryLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 2,
  },
  container: {
    borderLeftWidth: 3,
    borderBottomWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  mainRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  iconBox: {
    width: 26,
    height: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 1,
  },
  iconEmoji: {
    fontSize: 13,
  },
  info: {
    flex: 1,
    gap: 3,
  },
  citiesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    flexWrap: "nowrap",
  },
  cityName: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    flex: 1,
  },
  arrow: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    flexShrink: 0,
  },
  metaRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  operatorName: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    flex: 1,
  },
  duration: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  rightBlock: {
    alignItems: "center",
    gap: 6,
    paddingTop: 2,
  },
  confidenceDot: {
    width: 7,
    height: 7,
    borderRadius: 3.5,
  },
  chevron: {
    fontSize: 9,
  },
  expandedBlock: {
    marginTop: 10,
    paddingTop: 10,
    borderTopWidth: 1,
    gap: 8,
  },
  badgesRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  badge: {
    borderWidth: 1,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  badgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1,
  },
  distanceText: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  notes: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
  },
  alertBox: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderLeftWidth: 3,
  },
  alertIcon: {
    fontSize: 12,
    marginTop: 1,
  },
  alertText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
    flex: 1,
  },
  bookingLink: {
    fontFamily: "Inter_700Bold",
    fontSize: 12,
    color: Colors.magenta,
    letterSpacing: 0.5,
  },
});
