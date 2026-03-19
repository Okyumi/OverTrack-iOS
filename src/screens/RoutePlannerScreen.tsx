import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  Platform,
  Dimensions,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { useNavigation } from "@react-navigation/native";
import type { NativeStackNavigationProp } from "@react-navigation/native-stack";

import { routesApi, operatorsApi } from "@/api/client";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { Typography } from "@/theme/typography";
import type { PlannerStackParamList } from "@/navigation/AppNavigator";
import type { RouteWithLegs, Operator } from "@/types/schema";

import SearchBar from "@/components/SearchBar";
import RouteMap from "@/components/RouteMap";
import LegsList from "@/components/LegsList";
import RouteStats from "@/components/RouteStats";

const { height: SCREEN_HEIGHT } = Dimensions.get("window");
const MAP_HEIGHT = Math.floor(SCREEN_HEIGHT * 0.38);

type NavProp = NativeStackNavigationProp<PlannerStackParamList, "RoutePlanner">;

export default function RoutePlannerScreen() {
  const colors = useColors();
  const navigation = useNavigation<NavProp>();

  const [fromCity, setFromCity] = useState("Tokyo");
  const [toCity, setToCity] = useState("Ushuaia");
  const [searchKey, setSearchKey] = useState<string | null>(null);
  const [selectedLeg, setSelectedLeg] = useState<number | null>(null);

  // Auto-trigger default search on mount
  useEffect(() => {
    setSearchKey(`${fromCity}__${toCity}__0`);
  }, []);

  const { data: routeData, isLoading, error, refetch } = useQuery<RouteWithLegs>({
    queryKey: ["routes/search", searchKey],
    queryFn: () => routesApi.search(fromCity, toCity),
    enabled: searchKey !== null,
    retry: 0,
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

  const handleSearch = useCallback(() => {
    setSelectedLeg(null);
    setSearchKey(`${fromCity}__${toCity}__${Date.now()}`);
  }, [fromCity, toCity]);

  const handleBuildItinerary = useCallback(() => {
    if (!routeData) return;
    navigation.push("Itinerary", { routeId: routeData.id });
  }, [navigation, routeData]);

  const legs = routeData?.legs ?? [];

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header brand bar */}
        <View style={[styles.brandBar, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
          <View style={styles.brandRow}>
            <View style={styles.logoBox}>
              <Text style={styles.logoText}>OT</Text>
            </View>
            <Text style={[styles.brandName, { color: colors.text }]}>
              OVERTRACK
            </Text>
            <Text style={[styles.brandTagline, { color: colors.textMuted }]}>
              OVERLAND ROUTE PLANNER
            </Text>
          </View>
        </View>

        {/* Search bar */}
        <SearchBar
          fromCity={fromCity}
          toCity={toCity}
          onChangeFrom={setFromCity}
          onChangeTo={setToCity}
          onSearch={handleSearch}
          isLoading={isLoading}
        />

        {/* Map */}
        <View style={[styles.mapContainer, { height: MAP_HEIGHT }]}>
          {isLoading ? (
            <View style={[styles.mapLoader, { backgroundColor: colors.surface }]}>
              <ActivityIndicator size="large" color={Colors.magenta} />
              <Text style={[styles.loaderText, { color: colors.textMuted }]}>
                FINDING ROUTE
              </Text>
            </View>
          ) : (
            <RouteMap
              legs={legs}
              selectedLeg={selectedLeg}
              onLegSelect={setSelectedLeg}
            />
          )}
        </View>

        {/* Content: route header + legs list + stats */}
        <View style={[styles.sidePanel, { backgroundColor: colors.surface, borderTopColor: colors.border }]}>
          {routeData ? (
            <>
              {/* Route header */}
              <View
                style={[
                  styles.routeHeader,
                  {
                    backgroundColor: colors.surface,
                    borderBottomColor: colors.border,
                  },
                ]}
              >
                <View style={styles.routeHeaderLeft}>
                  <Text style={[styles.routeTitle, { color: colors.text }]} numberOfLines={1}>
                    {routeData.name}
                  </Text>
                  <Text style={[styles.routeSubtitle, { color: colors.textMuted }]}>
                    {routeData.fromCity} → {routeData.toCity}
                  </Text>
                </View>
                <TouchableOpacity
                  onPress={handleBuildItinerary}
                  style={[styles.itineraryBtn, { borderColor: colors.borderStrong }]}
                  activeOpacity={0.75}
                >
                  <Text style={[styles.itineraryBtnText, { color: colors.text }]}>
                    ITINERARY →
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Legs list */}
              <View style={styles.legsContainer}>
                <LegsList
                  legs={legs}
                  operators={operatorsMap}
                  selectedLeg={selectedLeg}
                  onLegSelect={setSelectedLeg}
                />
              </View>

              {/* Stats bar */}
              <RouteStats route={routeData} />
            </>
          ) : error ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconBox, { borderColor: colors.border }]}>
                <Text style={styles.emptyIcon}>✕</Text>
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                No route found
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
                Try "Tokyo" → "Ushuaia" to see the sample route
              </Text>
              <TouchableOpacity
                onPress={() => {
                  setFromCity("Tokyo");
                  setToCity("Ushuaia");
                  setSearchKey(`Tokyo__Ushuaia__${Date.now()}`);
                }}
                style={[styles.retryBtn]}
                activeOpacity={0.8}
              >
                <Text style={styles.retryText}>TRY SAMPLE ROUTE</Text>
              </TouchableOpacity>
            </View>
          ) : !isLoading ? (
            <View style={styles.emptyState}>
              <View style={[styles.emptyIconBox, { borderColor: colors.border }]}>
                <Text style={[styles.emptyIcon, { color: Colors.magenta }]}>◈</Text>
              </View>
              <Text style={[styles.emptyTitle, { color: colors.text }]}>
                Plan your overland route
              </Text>
              <Text style={[styles.emptySubtitle, { color: colors.textMuted }]}>
                Enter origin and destination cities above
              </Text>
            </View>
          ) : null}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  container: {
    flex: 1,
  },
  brandBar: {
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBox: {
    width: 28,
    height: 28,
    backgroundColor: Colors.magenta,
    alignItems: "center",
    justifyContent: "center",
  },
  logoText: {
    fontFamily: "Inter_900Black",
    fontSize: 12,
    color: Colors.white,
    letterSpacing: 1,
  },
  brandName: {
    fontFamily: "Inter_900Black",
    fontSize: 14,
    letterSpacing: 2.5,
  },
  brandTagline: {
    fontFamily: "Inter_400Regular",
    fontSize: 8,
    letterSpacing: 1.5,
    marginLeft: 2,
  },
  mapContainer: {
    overflow: "hidden",
  },
  mapLoader: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loaderText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 2,
  },
  sidePanel: {
    flex: 1,
    borderTopWidth: 1,
    overflow: "hidden",
  },
  routeHeader: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  routeHeaderLeft: {
    flex: 1,
  },
  routeTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  routeSubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 10,
    letterSpacing: 1.2,
    marginTop: 1,
    textTransform: "uppercase",
  },
  itineraryBtn: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 6,
  },
  itineraryBtnText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
  },
  legsContainer: {
    flex: 1,
  },
  emptyState: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
    gap: 10,
  },
  emptyIconBox: {
    width: 44,
    height: 44,
    borderWidth: 1,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 4,
  },
  emptyIcon: {
    fontSize: 20,
    color: Colors.magenta,
  },
  emptyTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
    textAlign: "center",
  },
  emptySubtitle: {
    fontFamily: "Inter_400Regular",
    fontSize: 11,
    textAlign: "center",
    lineHeight: 17,
    letterSpacing: 0.5,
  },
  retryBtn: {
    backgroundColor: Colors.magenta,
    paddingHorizontal: 14,
    paddingVertical: 8,
    marginTop: 8,
  },
  retryText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.white,
  },
});
