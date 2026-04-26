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

const HERO_IMAGE =
  "https://static.prod-images.emergentagent.com/jobs/75fb2144-adc8-47fe-83c7-3cc3400ff3b7/images/7f092101561a78e7decfb1fa6dc4484359f42b16dad19d30dcc8d5956108e5ee.png";

export default function Home() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} testID="home-screen">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.brandRow}>
          <View style={styles.logoBadge}>
            <Ionicons name="locate" size={18} color="#FFFFFF" />
          </View>
          <Text style={styles.brandText}>PortTag</Text>
        </View>

        <View style={styles.heroWrap}>
          <Image
            source={{ uri: HERO_IMAGE }}
            style={styles.heroImage}
            resizeMode="contain"
          />
        </View>

        <View style={styles.copyBlock}>
          <Text style={styles.title} testID="home-title">
            PortTag
          </Text>
          <Text style={styles.subtitle}>
            Your smart Bluetooth companion for finding what matters.
          </Text>
        </View>

        <View style={styles.buttonStack}>
          <TouchableOpacity
            style={styles.btnPrimary}
            activeOpacity={0.85}
            onPress={() => router.push("/setup")}
            testID="home-setup-button"
          >
            <Text style={styles.btnPrimaryText}>Set up your PortTag</Text>
            <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.btnSecondary}
            activeOpacity={0.85}
            onPress={() => router.push("/tracking")}
            testID="home-tracking-button"
          >
            <Text style={styles.btnSecondaryText}>Download tracking app</Text>
            <Ionicons name="cloud-download-outline" size={18} color="#FFFFFF" />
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
  brandRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  logoBadge: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  brandText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#0A0A0A",
    letterSpacing: 0.5,
  },
  heroWrap: {
    marginTop: 16,
    height: 240,
    borderRadius: 24,
    backgroundColor: "#F9FAFB",
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  heroImage: { width: "85%", height: "85%" },
  copyBlock: { marginTop: 28, marginBottom: 28 },
  title: {
    fontSize: 36,
    fontWeight: "800",
    color: "#0A0A0A",
    letterSpacing: 0.5,
  },
  subtitle: {
    marginTop: 8,
    fontSize: 16,
    lineHeight: 24,
    color: "#6B7280",
    fontWeight: "400",
  },
  buttonStack: { gap: 12 },
  btnPrimary: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnPrimaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  btnSecondary: {
    backgroundColor: "#007AFF",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  btnSecondaryText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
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
