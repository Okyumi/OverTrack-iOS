import React, {
  createContext,
  useContext,
  useState,
  useMemo,
  ReactNode,
} from "react";
import { Colors, ThemeColors } from "./colors";

type ColorMode = "dark" | "light";

interface ThemeContextValue {
  mode: ColorMode;
  colors: ThemeColors;
  toggleMode: () => void;
  isDark: boolean;
}

const ThemeContext = createContext<ThemeContextValue>({
  mode: "dark",
  colors: Colors.dark,
  toggleMode: () => {},
  isDark: true,
});

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [mode, setMode] = useState<ColorMode>("dark");

  const toggleMode = () =>
    setMode((prev) => (prev === "dark" ? "light" : "dark"));

  const value = useMemo<ThemeContextValue>(
    () => ({
      mode,
      colors: mode === "dark" ? Colors.dark : Colors.light,
      toggleMode,
      isDark: mode === "dark",
    }),
    [mode]
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error("useTheme must be used within ThemeProvider");
  return ctx;
}

// Shorthand hook for just colors
export function useColors(): ThemeColors {
  return useTheme().colors;
}
