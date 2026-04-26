import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";

type Step = {
  num: number;
  icon: keyof typeof Ionicons.glyphMap;
  title: string;
  description: string;
};

const STEPS: Step[] = [
  {
    num: 1,
    icon: "battery-charging-outline",
    title: "Activate your tracker",
    description:
      "Insert the battery or press the button to power on your PortTag.",
  },
  {
    num: 2,
    icon: "cloud-download-outline",
    title: "Download the tracking app",
    description: "Get the official tracking app from your device's app store.",
  },
  {
    num: 3,
    icon: "bluetooth-outline",
    title: "Turn on Bluetooth",
    description:
      "Enable Bluetooth in your phone settings so PortTag can connect.",
  },
  {
    num: 4,
    icon: "link-outline",
    title: "Connect the tracker",
    description:
      "Open the tracking app and pair your PortTag when it appears.",
  },
  {
    num: 5,
    icon: "volume-high-outline",
    title: "Test the sound button",
    description:
      "Tap the sound test in the app to confirm everything works correctly.",
  },
];

export default function Setup() {
  const router = useRouter();

  return (
    <SafeAreaView style={styles.safe} testID="setup-screen">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>GET STARTED</Text>
        <Text style={styles.title}>Set up your PortTag</Text>
        <Text style={styles.subtitle}>
          Follow these 5 simple steps to start tracking what matters.
        </Text>

        <View style={styles.list}>
          {STEPS.map((s) => (
            <View
              key={s.num}
              style={styles.stepCard}
              testID={`setup-step-${s.num}`}
            >
              <View style={styles.stepLeft}>
                <View style={styles.stepNumberBadge}>
                  <Text style={styles.stepNumberText}>{s.num}</Text>
                </View>
              </View>
              <View style={styles.stepBody}>
                <View style={styles.stepHeader}>
                  <Ionicons name={s.icon} size={20} color="#007AFF" />
                  <Text style={styles.stepTitle}>{s.title}</Text>
                </View>
                <Text style={styles.stepDescription}>{s.description}</Text>
              </View>
            </View>
          ))}
        </View>

        <TouchableOpacity
          style={styles.nextButton}
          activeOpacity={0.85}
          onPress={() => router.push("/tracking")}
          testID="setup-next-button"
        >
          <Text style={styles.nextButtonText}>Get the tracking app</Text>
          <Ionicons name="arrow-forward" size={18} color="#FFFFFF" />
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: { padding: 24, paddingBottom: 40 },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#007AFF",
    letterSpacing: 1.2,
    marginBottom: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: "800",
    color: "#0A0A0A",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    lineHeight: 22,
    color: "#6B7280",
    marginTop: 8,
    marginBottom: 24,
  },
  list: { gap: 12 },
  stepCard: {
    flexDirection: "row",
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 8,
    elevation: 1,
    gap: 14,
  },
  stepLeft: { paddingTop: 2 },
  stepNumberBadge: {
    width: 32,
    height: 32,
    borderRadius: 999,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
  },
  stepNumberText: { color: "#FFFFFF", fontWeight: "700", fontSize: 14 },
  stepBody: { flex: 1 },
  stepHeader: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginBottom: 4,
  },
  stepTitle: { fontSize: 16, fontWeight: "700", color: "#0A0A0A" },
  stepDescription: {
    fontSize: 14,
    lineHeight: 20,
    color: "#6B7280",
  },
  nextButton: {
    marginTop: 28,
    backgroundColor: "#007AFF",
    borderRadius: 999,
    paddingVertical: 16,
    paddingHorizontal: 24,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  nextButtonText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
});
