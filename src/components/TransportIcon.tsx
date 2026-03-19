import React from "react";
import { View, Text, StyleSheet } from "react-native";
import { Colors } from "@/theme/colors";
import type { TransportType } from "@/types/schema";

interface TransportIconProps {
  type: TransportType;
  size?: number;
  showBorder?: boolean;
  bordered?: boolean;
}

const TRANSPORT_EMOJI: Record<TransportType, string> = {
  train: "🚂",
  bus: "🚌",
  ferry: "⛴",
  cruise: "🛳",
};

const TRANSPORT_SYMBOL: Record<TransportType, string> = {
  train: "━━",
  bus: "⬛",
  ferry: "〰",
  cruise: "♦",
};

export const TRANSPORT_COLOR: Record<TransportType, string> = {
  train: Colors.transport.train,
  bus: Colors.transport.bus,
  ferry: Colors.transport.ferry,
  cruise: Colors.transport.cruise,
};

export const TRANSPORT_LABEL: Record<TransportType, string> = {
  train: "Train",
  bus: "Bus",
  ferry: "Ferry",
  cruise: "Cruise",
};

export default function TransportIcon({
  type,
  size = 24,
  bordered = true,
}: TransportIconProps) {
  const color = TRANSPORT_COLOR[type];
  const emoji = TRANSPORT_EMOJI[type];

  return (
    <View
      style={[
        styles.container,
        {
          width: size,
          height: size,
          borderColor: color,
          backgroundColor: `${color}20`,
        },
        !bordered && styles.noBorder,
      ]}
    >
      <Text style={{ fontSize: size * 0.5 }}>{emoji}</Text>
    </View>
  );
}

// Dot indicator for confidence / type in lists
export function TransportDot({ type, size = 8 }: { type: TransportType; size?: number }) {
  return (
    <View
      style={{
        width: size,
        height: size,
        backgroundColor: TRANSPORT_COLOR[type],
      }}
    />
  );
}

// Inline type badge (text label with colored border)
export function TransportBadge({ type }: { type: TransportType }) {
  const color = TRANSPORT_COLOR[type];
  return (
    <View style={[styles.badge, { borderColor: color }]}>
      <Text style={[styles.badgeText, { color }]}>
        {TRANSPORT_LABEL[type].toUpperCase()}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderRadius: 0,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  noBorder: {
    borderWidth: 0,
    backgroundColor: "transparent",
  },
  badge: {
    borderWidth: 1,
    paddingHorizontal: 5,
    paddingVertical: 2,
    borderRadius: 0,
  },
  badgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.2,
  },
});
