import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { Image, View, StyleSheet } from "react-native";
import { PORTTAG_LOGO } from "../src/logo";
import { AuthProvider } from "../src/auth";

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
    <AuthProvider>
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
          name="track"
          options={{
            title: "Track",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="setup"
          options={{
            title: "Setup",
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
        <Stack.Screen
          name="auth"
          options={{
            title: "Sign in",
            headerTitle: () => <HeaderTitle />,
            presentation: "modal",
          }}
        />
        <Stack.Screen
          name="tags"
          options={{
            title: "My Tags",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="found"
          options={{
            title: "Found a PortTag",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="messages/index"
          options={{
            title: "Messages",
            headerTitle: () => <HeaderTitle />,
          }}
        />
        <Stack.Screen
          name="messages/[id]"
          options={{
            title: "Chat",
            headerTitle: () => <HeaderTitle />,
          }}
        />
      </Stack>
    </AuthProvider>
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
