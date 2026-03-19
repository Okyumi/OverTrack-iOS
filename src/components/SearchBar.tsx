import React from "react";
import {
  View,
  TextInput,
  TouchableOpacity,
  Text,
  StyleSheet,
  ActivityIndicator,
  Platform,
} from "react-native";
import { useColors } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { Typography } from "@/theme/typography";

interface SearchBarProps {
  fromCity: string;
  toCity: string;
  onChangeFrom: (text: string) => void;
  onChangeTo: (text: string) => void;
  onSearch: () => void;
  isLoading?: boolean;
}

export default function SearchBar({
  fromCity,
  toCity,
  onChangeFrom,
  onChangeTo,
  onSearch,
  isLoading = false,
}: SearchBarProps) {
  const colors = useColors();

  return (
    <View style={[styles.container, { backgroundColor: colors.surface, borderBottomColor: colors.border }]}>
      <View style={styles.inputRow}>
        {/* FROM input */}
        <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.inputLabel, { color: colors.textMuted }]}>FROM</Text>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={fromCity}
            onChangeText={onChangeFrom}
            placeholder="City..."
            placeholderTextColor={colors.textMuted}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="next"
          />
        </View>

        {/* Arrow separator */}
        <Text style={[styles.arrow, { color: colors.textSecondary }]}>→</Text>

        {/* TO input */}
        <View style={[styles.inputWrapper, { borderColor: colors.border, backgroundColor: colors.inputBackground }]}>
          <Text style={[styles.inputLabel, { color: colors.textMuted }]}>TO</Text>
          <TextInput
            style={[styles.input, { color: colors.text }]}
            value={toCity}
            onChangeText={onChangeTo}
            placeholder="City..."
            placeholderTextColor={colors.textMuted}
            autoCapitalize="words"
            autoCorrect={false}
            returnKeyType="search"
            onSubmitEditing={onSearch}
          />
        </View>

        {/* Search button */}
        <TouchableOpacity
          style={[styles.button, isLoading && styles.buttonLoading]}
          onPress={onSearch}
          disabled={isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator size="small" color={Colors.white} />
          ) : (
            <Text style={styles.buttonText}>PLAN</Text>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderBottomWidth: 1,
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  inputRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  inputWrapper: {
    flex: 1,
    borderWidth: 1,
    paddingHorizontal: 10,
    paddingVertical: Platform.OS === "ios" ? 8 : 6,
    borderRadius: 0,
  },
  inputLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 8,
    letterSpacing: 1.5,
    marginBottom: 2,
  },
  input: {
    fontFamily: "Inter_500Medium",
    fontSize: Typography.sizes.base,
    padding: 0,
    margin: 0,
  },
  arrow: {
    fontFamily: "Inter_700Bold",
    fontSize: 16,
  },
  button: {
    backgroundColor: Colors.magenta,
    paddingHorizontal: 14,
    paddingVertical: 14,
    borderRadius: 0,
    alignItems: "center",
    justifyContent: "center",
    minWidth: 52,
  },
  buttonLoading: {
    opacity: 0.7,
  },
  buttonText: {
    fontFamily: "Inter_900Black",
    fontSize: 10,
    letterSpacing: 1.8,
    color: Colors.white,
    textTransform: "uppercase",
  },
});
