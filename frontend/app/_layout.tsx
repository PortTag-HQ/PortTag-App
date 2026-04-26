import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#FFFFFF" },
          headerTintColor: "#0A0A0A",
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 17,
            letterSpacing: 0.3,
          },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#FFFFFF" },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen name="setup" options={{ title: "Setup" }} />
        <Stack.Screen name="tracking" options={{ title: "Tracking App" }} />
        <Stack.Screen name="help" options={{ title: "Help & Support" }} />
      </Stack>
    </>
  );
}
