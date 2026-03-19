// OverTrack Typography — Inter font system
// Bold, uppercase, wide tracking per MIT ML aesthetic

export const Typography = {
  // Font families (loaded via expo-google-fonts)
  fonts: {
    regular: "Inter_400Regular",
    medium: "Inter_500Medium",
    semibold: "Inter_600SemiBold",
    bold: "Inter_700Bold",
    black: "Inter_900Black",
    mono: "SpaceMono",
  },

  // Font sizes
  sizes: {
    xxs: 9,
    xs: 10,
    sm: 11,
    md: 13,
    base: 14,
    lg: 16,
    xl: 18,
    "2xl": 22,
    "3xl": 28,
    "4xl": 36,
  },

  // Letter spacing values (letterSpacing in React Native)
  tracking: {
    tight: -0.5,
    normal: 0,
    wide: 0.8,
    wider: 1.2,
    widest: 2.0,
    uppercase: 1.6,
  },

  // Line heights
  leading: {
    tight: 1.1,
    snug: 1.25,
    normal: 1.4,
    relaxed: 1.6,
  },
} as const;

// Utility: uppercase label style
export const labelStyle = {
  fontFamily: "Inter_700Bold",
  fontSize: Typography.sizes.xs,
  letterSpacing: Typography.tracking.uppercase,
  textTransform: "uppercase" as const,
};

// Utility: section header style
export const sectionHeaderStyle = {
  fontFamily: "Inter_900Black",
  fontSize: Typography.sizes.xl,
  letterSpacing: Typography.tracking.wide,
  textTransform: "uppercase" as const,
};
