import React, { useState, useCallback, useMemo } from "react";
import { FlatList, StyleSheet } from "react-native";
import LegItem from "./LegItem";
import type { RouteLeg, Operator } from "@/types/schema";

interface LegsListProps {
  legs: RouteLeg[];
  operators: Map<number, Operator>;
  selectedLeg: number | null;
  onLegSelect: (legId: number | null) => void;
}

export default function LegsList({
  legs,
  operators,
  selectedLeg,
  onLegSelect,
}: LegsListProps) {
  const [expandedLeg, setExpandedLeg] = useState<number | null>(null);

  const handlePress = useCallback(
    (legId: number) => {
      const next = expandedLeg === legId ? null : legId;
      setExpandedLeg(next);
      onLegSelect(next);
    },
    [expandedLeg, onLegSelect]
  );

  // Pre-compute country headers and border crossings
  const enrichedLegs = useMemo(() => {
    return legs.map((leg, idx) => {
      const prevLeg = legs[idx - 1];
      const showCountryHeader =
        idx > 0 && prevLeg?.toCountry !== leg.fromCountry;
      const isBorderCrossing = leg.fromCountry !== leg.toCountry;
      return { leg, showCountryHeader, isBorderCrossing };
    });
  }, [legs]);

  return (
    <FlatList
      data={enrichedLegs}
      keyExtractor={(item) => String(item.leg.id)}
      style={styles.list}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
      removeClippedSubviews={false}
      renderItem={({ item }) => (
        <LegItem
          leg={item.leg}
          operator={item.leg.operatorId ? (operators.get(item.leg.operatorId) ?? null) : null}
          isSelected={selectedLeg === item.leg.id}
          isExpanded={expandedLeg === item.leg.id}
          onPress={() => handlePress(item.leg.id)}
          showCountryHeader={item.showCountryHeader}
          isBorderCrossing={item.isBorderCrossing}
        />
      )}
    />
  );
}

const styles = StyleSheet.create({
  list: {
    flex: 1,
  },
  content: {
    paddingBottom: 24,
  },
});
