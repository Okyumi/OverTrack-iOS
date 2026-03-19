import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  SafeAreaView,
  Alert,
} from "react-native";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp, NativeStackScreenProps } from "@react-navigation/native-stack";

import { routesApi, itinerariesApi } from "@/api/client";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { TRANSPORT_COLOR, TRANSPORT_LABEL } from "@/components/TransportIcon";
import type { PlannerStackParamList } from "@/navigation/AppNavigator";
import type { RouteWithLegs, Operator, RouteLeg, PaceType } from "@/types/schema";
import { operatorsApi } from "@/api/client";

type Props = NativeStackScreenProps<PlannerStackParamList, "Itinerary">;

const PACE_OPTIONS: Array<{ value: PaceType; label: string; sublabel: string }> = [
  { value: "fast", label: "FAST", sublabel: "No rest days" },
  { value: "moderate", label: "MODERATE", sublabel: "1 day/stop" },
  { value: "slow", label: "SLOW", sublabel: "2 days/stop" },
];

const PACE_MULTIPLIERS: Record<PaceType, number> = {
  fast: 0,
  moderate: 1,
  slow: 2,
};

function formatDate(d: Date): string {
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatDuration(hours: number): string {
  if (hours < 24) return `${Math.round(hours)}h`;
  const d = Math.floor(hours / 24);
  return `${d}d`;
}

export default function ItineraryScreen({ route: navRoute }: Props) {
  const { routeId } = navRoute.params;
  const colors = useColors();
  const navigation = useNavigation<NativeStackNavigationProp<PlannerStackParamList>>();

  const [departureDate, setDepartureDate] = useState(new Date(2026, 4, 1)); // May 1 2026
  const [pace, setPace] = useState<PaceType>("moderate");
  const [restDays, setRestDays] = useState<Record<string, number>>({});
  const [savedId, setSavedId] = useState<number | null>(null);

  const { data: routeData, isLoading } = useQuery<RouteWithLegs>({
    queryKey: ["routes", routeId],
    queryFn: () => routesApi.get(routeId),
  });

  const { data: operators = [] } = useQuery<Operator[]>({
    queryKey: ["operators"],
    queryFn: operatorsApi.list,
  });

  const operatorsMap = useMemo(() => {
    const map = new Map<number, Operator>();
    operators.forEach((op) => map.set(op.id, op));
    return map;
  }, [operators]);

  // Initialize rest days when route loads
  useEffect(() => {
    if (!routeData?.legs) return;
    const initial: Record<string, number> = {};
    const multiplier = PACE_MULTIPLIERS[pace];

    // Add rest at border crossings and at regular intervals
    const legs = routeData.legs;
    const firstCity = legs[0]?.fromCity;
    const lastCity = legs[legs.length - 1]?.toCity;

    if (firstCity) initial[firstCity] = multiplier;
    if (lastCity) initial[lastCity] = multiplier;

    for (let i = 1; i < legs.length; i++) {
      const prev = legs[i - 1];
      const cur = legs[i];
      if (prev.toCountry !== cur.toCountry && !initial[cur.fromCity]) {
        initial[cur.fromCity] = multiplier;
      }
    }

    // Every ~5 legs, add a rest stop
    if (legs.length >= 8) {
      const step = Math.max(4, Math.floor(legs.length / 6));
      for (let i = step; i < legs.length; i += step) {
        const city = legs[i].fromCity;
        if (!initial[city]) initial[city] = multiplier;
      }
    }

    setRestDays(initial);
  }, [routeData, pace]);

  const saveMutation = useMutation({
    mutationFn: async () => {
      const restArray = Object.entries(restDays)
        .filter(([, d]) => d > 0)
        .map(([city, days]) => ({ city, days }));
      return itinerariesApi.create({
        routeId,
        departureDate: departureDate.toISOString().split("T")[0],
        pace,
        restDays: restArray,
      });
    },
    onSuccess: (data) => {
      setSavedId(data.id);
      Alert.alert("Saved!", `Itinerary #${data.id} has been saved.`);
    },
    onError: () => {
      Alert.alert("Error", "Could not save itinerary. Make sure the API is running.");
    },
  });

  // Build timeline
  const timeline = useMemo(() => {
    if (!routeData?.legs) return [];
    type TimelineItem = {
      type: "travel" | "rest";
      city: string;
      country: string;
      date: Date;
      endDate?: Date;
      leg?: RouteLeg;
      restDays?: number;
    };

    const items: TimelineItem[] = [];
    let currentDate = new Date(departureDate);

    for (const leg of routeData.legs) {
      const rest = restDays[leg.fromCity] ?? 0;
      if (rest > 0) {
        items.push({
          type: "rest",
          city: leg.fromCity,
          country: leg.fromCountry,
          date: new Date(currentDate),
          restDays: rest,
        });
        currentDate = new Date(currentDate.getTime() + rest * 86400000);
      }
      const travelDays = Math.max(1, Math.ceil(leg.durationHours / 24));
      items.push({
        type: "travel",
        city: leg.fromCity,
        country: leg.fromCountry,
        date: new Date(currentDate),
        endDate: new Date(currentDate.getTime() + travelDays * 86400000),
        leg,
      });
      currentDate = new Date(currentDate.getTime() + travelDays * 86400000);
    }

    const lastLeg = routeData.legs[routeData.legs.length - 1];
    if (lastLeg) {
      const rest = restDays[lastLeg.toCity] ?? 0;
      if (rest > 0) {
        items.push({
          type: "rest",
          city: lastLeg.toCity,
          country: lastLeg.toCountry,
          date: new Date(currentDate),
          restDays: rest,
        });
      }
    }

    return items;
  }, [routeData, departureDate, restDays]);

  const totalDays = useMemo(() => {
    if (timeline.length === 0) return 0;
    const start = departureDate.getTime();
    const lastItem = timeline[timeline.length - 1];
    const end =
      lastItem.endDate?.getTime() ??
      lastItem.date.getTime() + (lastItem.restDays ?? 0) * 86400000;
    return Math.ceil((end - start) / 86400000);
  }, [timeline, departureDate]);

  const adjustRest = useCallback((city: string, delta: number) => {
    setRestDays((prev) => ({
      ...prev,
      [city]: Math.max(0, (prev[city] ?? 0) + delta),
    }));
  }, []);

  // CO2 calcs
  const co2Flight = routeData
    ? Math.round(routeData.totalDistanceKm * 0.255)
    : 0;
  const co2Overland = routeData
    ? Math.round(routeData.totalDistanceKm * 0.04)
    : 0;

  if (isLoading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.magenta} />
          <Text style={[styles.loadingText, { color: colors.textMuted }]}>
            LOADING ROUTE
          </Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!routeData) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={[styles.errorText, { color: colors.text }]}>
            Route not found
          </Text>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backBtnText}>← GO BACK</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView
        style={[styles.scroll, { backgroundColor: colors.background }]}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Route label */}
        <View style={[styles.routeLabel, { borderBottomColor: colors.border }]}>
          <Text style={[styles.routeName, { color: colors.text }]}>
            {routeData.name}
          </Text>
          <Text style={[styles.routeCities, { color: colors.textMuted }]}>
            {routeData.fromCity} → {routeData.toCity}
          </Text>
        </View>

        {/* Departure date */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            DEPARTURE DATE
          </Text>
          <View style={[styles.datePicker, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
            <TextInput
              style={[styles.dateText, { color: colors.text, flex: 1, padding: 0, margin: 0 }]}
              value={departureDate.toISOString().split('T')[0]}
              onChangeText={(text) => {
                const parsed = new Date(text);
                if (!isNaN(parsed.getTime())) setDepartureDate(parsed);
              }}
              placeholder="YYYY-MM-DD"
              placeholderTextColor={colors.textMuted}
              keyboardType="numbers-and-punctuation"
            />
            <Text style={[styles.dateIcon, { color: colors.textMuted }]}>📅</Text>
          </View>
        </View>

        {/* Pace selector */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            TRAVEL PACE
          </Text>
          <View style={styles.paceRow}>
            {PACE_OPTIONS.map(({ value, label, sublabel }) => {
              const isActive = pace === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => setPace(value)}
                  style={[
                    styles.paceBtn,
                    {
                      borderColor: isActive ? Colors.magenta : colors.border,
                      backgroundColor: isActive ? `${Colors.magenta}18` : "transparent",
                    },
                  ]}
                  activeOpacity={0.8}
                >
                  <Text
                    style={[
                      styles.paceBtnLabel,
                      { color: isActive ? Colors.magenta : colors.text },
                    ]}
                  >
                    {label}
                  </Text>
                  <Text
                    style={[styles.paceBtnSub, { color: colors.textMuted }]}
                  >
                    {sublabel}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </View>

        {/* Summary stats */}
        <View style={[styles.summaryRow, { borderColor: colors.border }]}>
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {totalDays}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
              TOTAL DAYS
            </Text>
          </View>
          <View style={[styles.summaryDivider, { backgroundColor: colors.border }]} />
          <View style={styles.summaryItem}>
            <Text style={[styles.summaryValue, { color: colors.text }]}>
              {formatDate(departureDate)}
            </Text>
            <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
              DEPARTURE
            </Text>
          </View>
        </View>

        {/* CO2 comparison */}
        <View style={[styles.co2Card, { borderColor: colors.border }]}>
          <View style={[styles.co2Header, { borderBottomColor: colors.border }]}>
            <Text style={styles.co2Icon}>🌿</Text>
            <Text style={[styles.co2Title, { color: colors.text }]}>
              CARBON FOOTPRINT
            </Text>
          </View>
          <View style={styles.co2Grid}>
            <View style={[styles.co2Cell, { borderRightColor: colors.border }]}>
              <Text style={[styles.co2Label, { color: colors.textMuted }]}>
                OVERLAND
              </Text>
              <Text style={[styles.co2Number, { color: Colors.magenta }]}>
                {(co2Overland / 1000).toFixed(1)}
              </Text>
              <Text style={[styles.co2Unit, { color: colors.textMuted }]}>
                tons CO₂
              </Text>
            </View>
            <View style={[styles.co2Cell, { borderRightWidth: 0 }]}>
              <Text style={[styles.co2Label, { color: colors.textMuted }]}>
                ✈ FLYING
              </Text>
              <Text style={[styles.co2Number, { color: colors.text }]}>
                {(co2Flight / 1000).toFixed(1)}
              </Text>
              <Text style={[styles.co2Unit, { color: colors.textMuted }]}>
                tons CO₂
              </Text>
            </View>
          </View>
          <View style={[styles.co2Footer, { borderTopColor: colors.border }]}>
            <Text style={[styles.co2FooterText, { color: colors.textSecondary }]}>
              You save{" "}
              <Text style={{ color: Colors.magenta, fontFamily: "Inter_700Bold" }}>
                {((co2Flight - co2Overland) / 1000).toFixed(1)} tons
              </Text>{" "}
              of CO₂ — equivalent to ~{Math.round((co2Flight - co2Overland) / 330)} transatlantic flights.
            </Text>
          </View>
        </View>

        {/* Timeline */}
        <View style={styles.section}>
          <Text style={[styles.sectionLabel, { color: colors.textMuted }]}>
            TIMELINE
          </Text>
          <View style={styles.timeline}>
            {timeline.map((item, idx) => (
              <View key={idx} style={styles.timelineRow}>
                {/* Line + dot */}
                <View style={styles.timelineTrack}>
                  <View
                    style={[
                      styles.timelineDot,
                      {
                        backgroundColor:
                          item.type === "rest"
                            ? "transparent"
                            : Colors.magenta,
                        borderColor:
                          item.type === "rest"
                            ? colors.borderStrong
                            : Colors.magenta,
                      },
                    ]}
                  />
                  {idx < timeline.length - 1 && (
                    <View
                      style={[
                        styles.timelineLine,
                        { backgroundColor: colors.border },
                      ]}
                    />
                  )}
                </View>

                {/* Content */}
                <View style={styles.timelineContent}>
                  <Text style={[styles.timelineDate, { color: colors.textMuted }]}>
                    {formatDate(item.date)}
                  </Text>

                  {item.type === "rest" ? (
                    <View style={styles.restRow}>
                      <Text style={[styles.restText, { color: colors.text }]}>
                        Rest in{" "}
                        <Text style={{ fontFamily: "Inter_700Bold" }}>
                          {item.city}
                        </Text>
                        , {item.country}
                      </Text>
                      <View style={styles.adjustRow}>
                        <TouchableOpacity
                          onPress={() => adjustRest(item.city, -1)}
                          style={[styles.adjustBtn, { borderColor: colors.border }]}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.adjustBtnText, { color: colors.text }]}>−</Text>
                        </TouchableOpacity>
                        <Text
                          style={[styles.restDaysCount, { color: colors.text }]}
                        >
                          {item.restDays}d
                        </Text>
                        <TouchableOpacity
                          onPress={() => adjustRest(item.city, 1)}
                          style={[styles.adjustBtn, { borderColor: colors.border }]}
                          activeOpacity={0.7}
                        >
                          <Text style={[styles.adjustBtnText, { color: colors.text }]}>+</Text>
                        </TouchableOpacity>
                      </View>
                    </View>
                  ) : item.leg ? (
                    <View style={styles.travelBlock}>
                      <Text style={[styles.travelCities, { color: colors.text }]}>
                        <Text style={{ fontFamily: "Inter_700Bold" }}>
                          {item.leg.fromCity}
                        </Text>
                        <Text style={{ color: colors.textMuted }}> → </Text>
                        <Text style={{ fontFamily: "Inter_700Bold" }}>
                          {item.leg.toCity}
                        </Text>
                      </Text>
                      <View style={styles.travelMeta}>
                        <View
                          style={[
                            styles.transportPill,
                            {
                              borderColor:
                                TRANSPORT_COLOR[item.leg.transportType],
                            },
                          ]}
                        >
                          <Text
                            style={[
                              styles.transportPillText,
                              { color: TRANSPORT_COLOR[item.leg.transportType] },
                            ]}
                          >
                            {TRANSPORT_LABEL[item.leg.transportType].toUpperCase()}
                          </Text>
                        </View>
                        <Text style={[styles.travelDuration, { color: colors.textSecondary }]}>
                          {formatDuration(item.leg.durationHours)}
                        </Text>
                        {item.leg.operatorId &&
                          operatorsMap.has(item.leg.operatorId) && (
                            <Text
                              style={[styles.operatorName, { color: colors.textMuted }]}
                              numberOfLines={1}
                            >
                              {operatorsMap.get(item.leg.operatorId)!.name}
                            </Text>
                          )}
                      </View>
                    </View>
                  ) : null}
                </View>
              </View>
            ))}
          </View>
        </View>

        {/* Save button */}
        <TouchableOpacity
          onPress={() => saveMutation.mutate()}
          disabled={saveMutation.isPending}
          style={[styles.saveBtn, saveMutation.isPending && styles.saveBtnLoading]}
          activeOpacity={0.85}
        >
          {saveMutation.isPending ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.saveBtnText}>
              {savedId ? "✓ SAVED" : "SAVE ITINERARY"}
            </Text>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 40,
    gap: 20,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 12,
  },
  loadingText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 2,
  },
  errorText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
  },
  backBtn: {
    paddingHorizontal: 14,
    paddingVertical: 8,
    backgroundColor: Colors.magenta,
  },
  backBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.white,
  },
  routeLabel: {
    paddingBottom: 16,
    borderBottomWidth: 1,
  },
  routeName: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
    letterSpacing: 0.5,
  },
  routeCities: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    letterSpacing: 1.2,
    marginTop: 3,
    textTransform: "uppercase",
  },
  section: {
    gap: 10,
  },
  sectionLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  datePicker: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    paddingHorizontal: 14,
    paddingVertical: 12,
  },
  dateText: {
    fontFamily: "Inter_500Medium",
    fontSize: 14,
  },
  dateIcon: {
    fontSize: 16,
  },
  paceRow: {
    flexDirection: "row",
    gap: 8,
  },
  paceBtn: {
    flex: 1,
    borderWidth: 1,
    padding: 10,
    alignItems: "center",
    gap: 3,
  },
  paceBtnLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
  },
  paceBtnSub: {
    fontFamily: "Inter_400Regular",
    fontSize: 9,
    letterSpacing: 0.5,
  },
  summaryRow: {
    flexDirection: "row",
    borderWidth: 1,
  },
  summaryItem: {
    flex: 1,
    padding: 14,
    alignItems: "center",
  },
  summaryValue: {
    fontFamily: "Inter_900Black",
    fontSize: 18,
    letterSpacing: -0.5,
  },
  summaryLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    letterSpacing: 1.5,
    marginTop: 3,
  },
  summaryDivider: {
    width: 1,
  },
  co2Card: {
    borderWidth: 1,
  },
  co2Header: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    padding: 12,
    borderBottomWidth: 1,
  },
  co2Icon: {
    fontSize: 14,
  },
  co2Title: {
    fontFamily: "Inter_700Bold",
    fontSize: 11,
    letterSpacing: 1.5,
  },
  co2Grid: {
    flexDirection: "row",
  },
  co2Cell: {
    flex: 1,
    padding: 14,
    borderRightWidth: 1,
    gap: 3,
  },
  co2Label: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
  },
  co2Number: {
    fontFamily: "Inter_900Black",
    fontSize: 26,
    letterSpacing: -1,
  },
  co2Unit: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    letterSpacing: 0.5,
  },
  co2Footer: {
    borderTopWidth: 1,
    padding: 12,
  },
  co2FooterText: {
    fontFamily: "Inter_400Regular",
    fontSize: 12,
    lineHeight: 18,
  },
  timeline: {
    gap: 0,
  },
  timelineRow: {
    flexDirection: "row",
    gap: 12,
    minHeight: 48,
  },
  timelineTrack: {
    alignItems: "center",
    width: 12,
    paddingTop: 4,
  },
  timelineDot: {
    width: 10,
    height: 10,
    borderRadius: 0,
    borderWidth: 2,
    flexShrink: 0,
  },
  timelineLine: {
    width: 1,
    flex: 1,
    marginTop: 3,
    minHeight: 20,
  },
  timelineContent: {
    flex: 1,
    paddingBottom: 16,
    gap: 5,
  },
  timelineDate: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    letterSpacing: 1,
    textTransform: "uppercase",
  },
  restRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    gap: 10,
  },
  restText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    flex: 1,
  },
  adjustRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  adjustBtn: {
    width: 26,
    height: 26,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  adjustBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 14,
    lineHeight: 16,
  },
  restDaysCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    fontVariant: ["tabular-nums"],
    width: 26,
    textAlign: "center",
  },
  travelBlock: {
    gap: 5,
  },
  travelCities: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    lineHeight: 18,
  },
  travelMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    flexWrap: "wrap",
  },
  transportPill: {
    borderWidth: 1,
    paddingHorizontal: 5,
    paddingVertical: 2,
  },
  transportPillText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.2,
  },
  travelDuration: {
    fontFamily: "Inter_500Medium",
    fontSize: 11,
    fontVariant: ["tabular-nums"],
  },
  operatorName: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    flex: 1,
  },
  saveBtn: {
    backgroundColor: Colors.magenta,
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },
  saveBtnLoading: {
    opacity: 0.7,
  },
  saveBtnText: {
    fontFamily: "Inter_900Black",
    fontSize: 11,
    letterSpacing: 2.5,
    color: Colors.white,
  },
});
