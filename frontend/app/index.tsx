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

export default function Home() {
  const router = useRouter();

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
          Your smart Bluetooth companion for finding what matters.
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

          <TouchableOpacity
            style={styles.btnDark}
            activeOpacity={0.85}
            onPress={() => router.push("/setup")}
            testID="home-setup-button"
          >
            <Text style={styles.btnDarkText}>Set up your PortTag</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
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
    height: 280,
    borderRadius: 24,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 24,
  },
  heroLogo: { width: "100%", height: "70%" },
  subtitle: {
    marginTop: 28,
    marginBottom: 28,
    fontSize: 16,
    lineHeight: 24,
    color: "#6B7280",
    fontWeight: "400",
    textAlign: "center",
    paddingHorizontal: 8,
  },
  buttonStack: { gap: 12 },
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
  btnSecondary: {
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
  btnSecondaryText: { color: "#0A0A0A", fontSize: 16, fontWeight: "600" },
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
  footer: {
    marginTop: 24,
    textAlign: "center",
    color: "#9CA3AF",
    fontSize: 12,
    letterSpacing: 0.5,
  },
});
