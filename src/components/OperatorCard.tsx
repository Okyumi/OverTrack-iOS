import React from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Linking,
} from "react-native";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { TRANSPORT_COLOR, TRANSPORT_LABEL } from "./TransportIcon";
import type { Operator } from "@/types/schema";

interface OperatorCardProps {
  operator: Operator;
}

function StarRating({ rating }: { rating: number }) {
  return (
    <View style={styles.starsRow}>
      {Array.from({ length: 5 }).map((_, i) => (
        <Text
          key={i}
          style={[
            styles.star,
            { color: i < rating ? "#F59E0B" : "#444444" },
          ]}
        >
          ★
        </Text>
      ))}
    </View>
  );
}

export default function OperatorCard({ operator }: OperatorCardProps) {
  const colors = useColors();
  const typeColor = TRANSPORT_COLOR[operator.transportType];
  const typeLabel = TRANSPORT_LABEL[operator.transportType];

  const handleBook = () => {
    if (operator.bookingUrl) {
      Linking.openURL(operator.bookingUrl).catch(() => {});
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
        },
      ]}
    >
      {/* Type stripe */}
      <View style={[styles.typeStripe, { backgroundColor: typeColor }]} />

      <View style={styles.content}>
        {/* Header row */}
        <View style={styles.header}>
          <View style={styles.iconBox}>
            <Text style={styles.iconEmoji}>
              {operator.transportType === "train"
                ? "🚂"
                : operator.transportType === "bus"
                ? "🚌"
                : operator.transportType === "ferry"
                ? "⛴"
                : "🛳"}
            </Text>
          </View>
          <View style={styles.nameBlock}>
            <Text
              style={[styles.name, { color: colors.text }]}
              numberOfLines={1}
            >
              {operator.name}
            </Text>
            <Text
              style={[styles.countries, { color: colors.textSecondary }]}
              numberOfLines={1}
            >
              {operator.countries.join(" · ")}
            </Text>
          </View>
        </View>

        {/* Footer row */}
        <View style={styles.footer}>
          <View
            style={[
              styles.typeBadge,
              { borderColor: typeColor },
            ]}
          >
            <Text style={[styles.typeBadgeText, { color: typeColor }]}>
              {typeLabel.toUpperCase()}
            </Text>
          </View>
          <StarRating rating={operator.reliabilityRating} />
        </View>

        {/* Booking link */}
        {operator.bookingUrl ? (
          <TouchableOpacity onPress={handleBook} style={styles.bookBtn} activeOpacity={0.7}>
            <Text style={styles.bookText}>BOOK TICKETS →</Text>
          </TouchableOpacity>
        ) : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 0,
    overflow: "hidden",
    flexDirection: "row",
  },
  typeStripe: {
    width: 3,
  },
  content: {
    flex: 1,
    padding: 12,
    gap: 10,
  },
  header: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderWidth: 1,
    borderColor: "#333333",
    alignItems: "center",
    justifyContent: "center",
  },
  iconEmoji: {
    fontSize: 16,
  },
  nameBlock: {
    flex: 1,
  },
  name: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    letterSpacing: 0.2,
  },
  countries: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    marginTop: 2,
  },
  footer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  typeBadge: {
    borderWidth: 1,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  typeBadgeText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.2,
  },
  starsRow: {
    flexDirection: "row",
    gap: 1,
  },
  star: {
    fontSize: 12,
  },
  bookBtn: {
    marginTop: 2,
  },
  bookText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.2,
    color: Colors.magenta,
  },
});
