// OverTrack Color System — MIT Media Lab Aesthetic
// Sharp, brutalist, black/white/magenta

export const Colors = {
  // Core
  black: "#000000",
  white: "#FFFFFF",
  magenta: "#FF0066",
  magentaDark: "#CC0052",

  // Transport type colors
  transport: {
    train: "#2563EB",
    bus: "#16A34A",
    ferry: "#EA580C",
    cruise: "#7C3AED",
  },

  // Confidence colors
  confidence: {
    verified: "#10B981",
    likely: "#F59E0B",
    unverified: "#EF4444",
  },

  // Dark mode
  dark: {
    background: "#000000",
    surface: "#0A0A0A",
    surfaceElevated: "#141414",
    border: "#1F1F1F",
    borderStrong: "#333333",
    text: "#FFFFFF",
    textSecondary: "#888888",
    textMuted: "#555555",
    tabBar: "#000000",
    tabBarBorder: "#1F1F1F",
    inputBackground: "#0F0F0F",
    selectedBackground: "#1A0A12",
  },

  // Light mode
  light: {
    background: "#FFFFFF",
    surface: "#F8F8F8",
    surfaceElevated: "#FFFFFF",
    border: "#E5E5E5",
    borderStrong: "#CCCCCC",
    text: "#000000",
    textSecondary: "#555555",
    textMuted: "#999999",
    tabBar: "#FFFFFF",
    tabBarBorder: "#E5E5E5",
    inputBackground: "#F0F0F0",
    selectedBackground: "#FFF0F5",
  },
} as const;

export type ThemeColors = typeof Colors.dark;
