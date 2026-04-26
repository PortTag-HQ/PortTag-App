import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  Image,
  SafeAreaView,
  ScrollView,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { PORTTAG_LOGO } from "../src/logo";
import { useAuth } from "../src/auth";

export default function Home() {
  const router = useRouter();
  const { user, logout } = useAuth();

  return (
    <SafeAreaView style={styles.safe} testID="home-screen">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroCard}>
          <Image
            source={{ uri: PORTTAG_LOGO }}
            style={styles.heroLogo}
            resizeMode="contain"
            testID="home-logo"
          />
        </View>

        <Text style={styles.subtitle}>
          {user
            ? `Hi ${user.display_name} — your smart Bluetooth companion for finding what matters.`
            : "Your smart Bluetooth companion for finding what matters."}
        </Text>

        <View style={styles.buttonStack}>
          <TouchableOpacity
            style={styles.btnPrimary}
            activeOpacity={0.85}
            onPress={() => router.push("/track")}
            testID="home-track-button"
          >
            <Text style={styles.btnPrimaryText}>Track my PortTag</Text>
            <Ionicons name="locate" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          {user ? (
            <>
              <TouchableOpacity
                style={styles.btnDark}
                activeOpacity={0.85}
                onPress={() => router.push("/messages")}
                testID="home-messages-button"
              >
                <Text style={styles.btnDarkText}>Messages</Text>
                <Ionicons name="chatbubbles" size={18} color="#FFFFFF" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnOutline}
                activeOpacity={0.85}
                onPress={() => router.push("/tags")}
                testID="home-tags-button"
              >
                <Text style={styles.btnOutlineText}>My tags</Text>
                <Ionicons name="pricetags-outline" size={18} color="#0A0A0A" />
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.btnOutline}
                activeOpacity={0.85}
                onPress={() => router.push("/found")}
                testID="home-found-button"
              >
                <Text style={styles.btnOutlineText}>I found a PortTag</Text>
                <Ionicons name="search" size={18} color="#0A0A0A" />
              </TouchableOpacity>
            </>
          ) : (
            <TouchableOpacity
              style={styles.btnDark}
              activeOpacity={0.85}
              onPress={() => router.push("/auth")}
              testID="home-signin-button"
            >
              <Text style={styles.btnDarkText}>Sign in to messages & tags</Text>
              <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
            </TouchableOpacity>
          )}

          <TouchableOpacity
            style={styles.btnOutline}
            activeOpacity={0.85}
            onPress={() => router.push("/setup")}
            testID="home-setup-button"
          >
            <Text style={styles.btnOutlineText}>Set up your PortTag</Text>
            <Ionicons name="construct-outline" size={18} color="#0A0A0A" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnOutline}
            activeOpacity={0.85}
            onPress={() => router.push("/help")}
            testID="home-help-button"
          >
            <Text style={styles.btnOutlineText}>Help & Support</Text>
            <Ionicons name="help-circle-outline" size={18} color="#0A0A0A" />
          </TouchableOpacity>
        </View>

        {user ? (
          <TouchableOpacity
            style={styles.signoutBtn}
            onPress={logout}
            testID="home-signout-button"
          >
            <Text style={styles.signoutText}>Sign out</Text>
          </TouchableOpacity>
        ) : null}

        <Text style={styles.footer}>v1.0 · Bluetooth tracking</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 24,
    paddingBottom: 32,
  },
  heroCard: {
    height: 240,
    borderRadius: 24,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  heroLogo: { width: "100%", height: "70%" },
  subtitle: {
    marginTop: 22,
    marginBottom: 22,
    fontSize: 15,
    lineHeight: 22,
    color: "#6B7280",
    fontWeight: "400",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  buttonStack: { gap: 10 },
  btnPrimary: {
    backgroundColor: "#007AFF",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnPrimaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  btnDark: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnDarkText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  btnOutline: {
    backgroundColor: "transparent",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnOutlineText: { color: "#0A0A0A", fontSize: 16, fontWeight: "600" },
  signoutBtn: { alignItems: "center", paddingVertical: 16, marginTop: 4 },
  signoutText: { color: "#9CA3AF", fontSize: 13, fontWeight: "500" },
  footer: {
    marginTop: 8,
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
