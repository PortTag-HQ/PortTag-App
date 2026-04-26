import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, View, StyleSheet } from "react-native";
import { PORTTAG_LOGO } from "../src/logo";

const HeaderTitle = () => (
  <View style={styles.headerWrap}>
    <Image
      source={{ uri: PORTTAG_LOGO }}
      style={styles.headerLogo}
      resizeMode="contain"
    />
  </View>
);

export default function RootLayout() {
  return (
    <>
      <StatusBar style="light" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: "#0A0A0A" },
          headerTintColor: "#FFFFFF",
          headerTitleStyle: {
            fontWeight: "700",
            fontSize: 17,
            letterSpacing: 0.3,
            color: "#FFFFFF",
          },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: "#FFFFFF" },
          headerTitleAlign: "center",
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="setup"
          options={{
            title: "Setup",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="tracking"
          options={{
            title: "Tracking App",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="help"
          options={{
            title: "Help & Support",
            headerTitle: () => <HeaderTitle />,
          }}
        />
      </Stack>
    </>
  );
}

const styles = StyleSheet.create({
  headerWrap: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
  },
  headerLogo: { width: 130, height: 30 },
});
