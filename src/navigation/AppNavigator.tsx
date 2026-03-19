import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useTheme } from "@/theme/ThemeContext";
import { Colors } from "@/theme/colors";
import { Typography } from "@/theme/typography";

// Screens
import RoutePlannerScreen from "@/screens/RoutePlannerScreen";
import OperatorsScreen from "@/screens/OperatorsScreen";
import ItineraryScreen from "@/screens/ItineraryScreen";

// ---- Navigation types ----
export type RootTabParamList = {
  Planner: undefined;
  Operators: undefined;
};

export type PlannerStackParamList = {
  RoutePlanner: undefined;
  Itinerary: { routeId: number };
};

const Tab = createBottomTabNavigator<RootTabParamList>();
const PlannerStack = createNativeStackNavigator<PlannerStackParamList>();

// ---- Planner stack (Planner + Itinerary) ----
function PlannerStackNavigator() {
  const { colors } = useTheme();
  return (
    <PlannerStack.Navigator
      screenOptions={{
        headerStyle: {
          backgroundColor: colors.background,
        },
        headerTintColor: colors.text,
        headerTitleStyle: {
          fontFamily: "Inter_700Bold",
          fontSize: Typography.sizes.base,
          letterSpacing: Typography.tracking.wide,
          textTransform: "uppercase",
        },
        headerShadowVisible: false,
        contentStyle: { backgroundColor: colors.background },
      }}
    >
      <PlannerStack.Screen
        name="RoutePlanner"
        component={RoutePlannerScreen}
        options={{ headerShown: false }}
      />
      <PlannerStack.Screen
        name="Itinerary"
        component={ItineraryScreen}
        options={{
          title: "Itinerary Builder",
          headerBackTitle: "Back",
        }}
      />
    </PlannerStack.Navigator>
  );
}

// ---- Custom tab bar icon ----
function TabIcon({
  label,
  focused,
  icon,
}: {
  label: string;
  focused: boolean;
  icon: string;
}) {
  const { colors } = useTheme();
  return (
    <View style={styles.tabIconContainer}>
      <Text
        style={[
          styles.tabIconText,
          { color: focused ? Colors.magenta : colors.textSecondary },
        ]}
      >
        {icon}
      </Text>
      <Text
        style={[
          styles.tabLabel,
          {
            color: focused ? Colors.magenta : colors.textSecondary,
          },
        ]}
      >
        {label}
      </Text>
    </View>
  );
}

// ---- Main App Navigator ----
export default function AppNavigator() {
  const { colors, isDark } = useTheme();

  return (
    <NavigationContainer
      theme={{
        dark: isDark,
        colors: {
          primary: Colors.magenta,
          background: colors.background,
          card: colors.surface,
          text: colors.text,
          border: colors.border,
          notification: Colors.magenta,
        },
        fonts: {
          regular: { fontFamily: "Inter_400Regular", fontWeight: "400" },
          medium: { fontFamily: "Inter_500Medium", fontWeight: "500" },
          bold: { fontFamily: "Inter_700Bold", fontWeight: "700" },
          heavy: { fontFamily: "Inter_900Black", fontWeight: "900" },
        },
      }}
    >
      <Tab.Navigator
        screenOptions={{
          headerShown: false,
          tabBarStyle: {
            backgroundColor: colors.tabBar,
            borderTopColor: colors.tabBarBorder,
            borderTopWidth: 1,
            height: 80,
            paddingBottom: 16,
            paddingTop: 8,
          },
          tabBarShowLabel: false,
        }}
      >
        <Tab.Screen
          name="Planner"
          component={PlannerStackNavigator}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="PLANNER" focused={focused} icon="◈" />
            ),
          }}
        />
        <Tab.Screen
          name="Operators"
          component={OperatorsScreen}
          options={{
            tabBarIcon: ({ focused }) => (
              <TabIcon label="OPERATORS" focused={focused} icon="⊞" />
            ),
          }}
        />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabIconContainer: {
    alignItems: "center",
    justifyContent: "center",
    gap: 3,
  },
  tabIconText: {
    fontSize: 18,
  },
  tabLabel: {
    fontFamily: "Inter_700Bold",
    fontSize: 9,
    letterSpacing: 1.5,
    textTransform: "uppercase",
  },
});
