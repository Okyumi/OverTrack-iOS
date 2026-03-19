import React, { useState, useMemo } from "react";
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TextInput,
  TouchableOpacity,
  ActivityIndicator,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { useQuery } from "@tanstack/react-query";
import { operatorsApi } from "@/api/client";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { Typography } from "@/theme/typography";
import OperatorCard from "@/components/OperatorCard";
import type { Operator, TransportType } from "@/types/schema";

const TRANSPORT_TYPES: Array<{ label: string; value: TransportType | "all" }> = [
  { label: "ALL", value: "all" },
  { label: "TRAIN", value: "train" },
  { label: "BUS", value: "bus" },
  { label: "FERRY", value: "ferry" },
  { label: "CRUISE", value: "cruise" },
];

export default function OperatorsScreen() {
  const colors = useColors();
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<TransportType | "all">("all");
  const [countryFilter, setCountryFilter] = useState<string>("all");
  const [showCountryPicker, setShowCountryPicker] = useState(false);

  const { data: operators = [], isLoading, error, refetch } = useQuery<Operator[]>({
    queryKey: ["operators"],
    queryFn: operatorsApi.list,
  });

  const countries = useMemo(() => {
    const set = new Set<string>();
    operators.forEach((op) => op.countries.forEach((c) => set.add(c)));
    return Array.from(set).sort();
  }, [operators]);

  const filtered = useMemo(() => {
    return operators.filter((op) => {
      if (search && !op.name.toLowerCase().includes(search.toLowerCase())) return false;
      if (typeFilter !== "all" && op.transportType !== typeFilter) return false;
      if (countryFilter !== "all" && !op.countries.includes(countryFilter)) return false;
      return true;
    });
  }, [operators, search, typeFilter, countryFilter]);

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <View style={[styles.container, { backgroundColor: colors.background }]}>
        {/* Header */}
        <View
          style={[
            styles.header,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <Text style={[styles.title, { color: colors.text }]}>
            TRANSPORT OPERATORS
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {operators.length} OPERATORS · {countries.length} COUNTRIES
          </Text>
        </View>

        {/* Search input */}
        <View
          style={[
            styles.searchRow,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <View
            style={[
              styles.searchInputWrapper,
              {
                borderColor: colors.border,
                backgroundColor: colors.inputBackground,
              },
            ]}
          >
            <Text style={[styles.searchIcon, { color: colors.textMuted }]}>⌕</Text>
            <TextInput
              style={[styles.searchInput, { color: colors.text }]}
              value={search}
              onChangeText={setSearch}
              placeholder="Search operators..."
              placeholderTextColor={colors.textMuted}
              autoCapitalize="none"
              autoCorrect={false}
              clearButtonMode="while-editing"
            />
          </View>
          <Text style={[styles.resultCount, { color: colors.textMuted }]}>
            {filtered.length}
          </Text>
        </View>

        {/* Transport type filter chips */}
        <View
          style={[
            styles.filterRow,
            { backgroundColor: colors.surface, borderBottomColor: colors.border },
          ]}
        >
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.filterChips}
          >
            {TRANSPORT_TYPES.map(({ label, value }) => {
              const isActive = typeFilter === value;
              return (
                <TouchableOpacity
                  key={value}
                  onPress={() => setTypeFilter(value)}
                  style={[
                    styles.chip,
                    {
                      backgroundColor: isActive ? Colors.magenta : "transparent",
                      borderColor: isActive ? Colors.magenta : colors.border,
                    },
                  ]}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.chipText,
                      { color: isActive ? Colors.white : colors.textSecondary },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}

            {/* Country selector */}
            <TouchableOpacity
              onPress={() => setShowCountryPicker(!showCountryPicker)}
              style={[
                styles.chip,
                {
                  backgroundColor:
                    countryFilter !== "all" ? Colors.magenta : "transparent",
                  borderColor:
                    countryFilter !== "all" ? Colors.magenta : colors.border,
                },
              ]}
              activeOpacity={0.7}
            >
              <Text
                style={[
                  styles.chipText,
                  {
                    color:
                      countryFilter !== "all"
                        ? Colors.white
                        : colors.textSecondary,
                  },
                ]}
              >
                {countryFilter !== "all" ? countryFilter.toUpperCase() : "COUNTRY ▾"}
              </Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Country picker dropdown */}
        {showCountryPicker && (
          <View
            style={[
              styles.countryDropdown,
              { backgroundColor: colors.surfaceElevated, borderColor: colors.border },
            ]}
          >
            <ScrollView style={styles.countryScroll} nestedScrollEnabled>
              <TouchableOpacity
                onPress={() => {
                  setCountryFilter("all");
                  setShowCountryPicker(false);
                }}
                style={[
                  styles.countryOption,
                  {
                    borderBottomColor: colors.border,
                    backgroundColor: countryFilter === "all" ? colors.selectedBackground : "transparent",
                  },
                ]}
              >
                <Text style={[styles.countryOptionText, { color: colors.text }]}>
                  All countries
                </Text>
              </TouchableOpacity>
              {countries.map((c) => (
                <TouchableOpacity
                  key={c}
                  onPress={() => {
                    setCountryFilter(c);
                    setShowCountryPicker(false);
                  }}
                  style={[
                    styles.countryOption,
                    {
                      borderBottomColor: colors.border,
                      backgroundColor:
                        countryFilter === c
                          ? colors.selectedBackground
                          : "transparent",
                    },
                  ]}
                >
                  <Text style={[styles.countryOptionText, { color: colors.text }]}>
                    {c}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        )}

        {/* Operators list */}
        {isLoading ? (
          <View style={styles.center}>
            <ActivityIndicator size="large" color={Colors.magenta} />
            <Text style={[styles.loadingText, { color: colors.textMuted }]}>
              LOADING OPERATORS
            </Text>
          </View>
        ) : error ? (
          <View style={styles.center}>
            <Text style={[styles.errorTitle, { color: colors.text }]}>
              Could not load operators
            </Text>
            <TouchableOpacity
              onPress={() => refetch()}
              style={styles.retryBtn}
              activeOpacity={0.8}
            >
              <Text style={styles.retryText}>RETRY</Text>
            </TouchableOpacity>
          </View>
        ) : filtered.length === 0 ? (
          <View style={styles.center}>
            <Text style={[styles.emptyText, { color: colors.textMuted }]}>
              No operators match your filters
            </Text>
          </View>
        ) : (
          <FlatList
            data={filtered}
            keyExtractor={(item) => String(item.id)}
            contentContainerStyle={styles.listContent}
            showsVerticalScrollIndicator={false}
            ItemSeparatorComponent={() => (
              <View style={[styles.separator, { backgroundColor: colors.border }]} />
            )}
            renderItem={({ item }) => <OperatorCard operator={item} />}
          />
        )}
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
  header: {
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderBottomWidth: 1,
  },
  title: {
    fontFamily: "Inter_900Black",
    fontSize: 18,
    letterSpacing: 2,
    textTransform: "uppercase",
  },
  subtitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 2,
    marginTop: 4,
  },
  searchRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderBottomWidth: 1,
    gap: 10,
  },
  searchInputWrapper: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 6,
  },
  searchIcon: {
    fontSize: 16,
  },
  searchInput: {
    flex: 1,
    fontFamily: "Inter_400Regular",
    fontSize: 13,
    padding: 0,
    margin: 0,
  },
  resultCount: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    minWidth: 24,
    textAlign: "right",
  },
  filterRow: {
    borderBottomWidth: 1,
    paddingVertical: 8,
  },
  filterChips: {
    paddingHorizontal: 16,
    gap: 6,
    flexDirection: "row",
  },
  chip: {
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: 5,
  },
  chipText: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
  },
  countryDropdown: {
    position: "absolute",
    top: 160,
    right: 16,
    left: 16,
    zIndex: 999,
    borderWidth: 1,
    maxHeight: 200,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 0,
    elevation: 8,
  },
  countryScroll: {
    flex: 1,
  },
  countryOption: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderBottomWidth: 1,
  },
  countryOptionText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  center: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    gap: 10,
  },
  loadingText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 2,
    marginTop: 10,
  },
  errorTitle: {
    fontFamily: "Inter_700Bold",
    fontSize: 13,
  },
  emptyText: {
    fontFamily: "Inter_400Regular",
    fontSize: 13,
  },
  retryBtn: {
    backgroundColor: Colors.magenta,
    paddingHorizontal: 14,
    paddingVertical: 8,
  },
  retryText: {
    fontFamily: "Inter_700Bold",
    fontSize: 10,
    letterSpacing: 1.5,
    color: Colors.white,
  },
  listContent: {
    padding: 12,
    gap: 8,
    paddingBottom: 32,
  },
  separator: {
    height: 8,
  },
});
