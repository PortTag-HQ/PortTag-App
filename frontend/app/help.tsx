import { useState } from "react";
import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Linking,
  LayoutAnimation,
  Platform,
  UIManager,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

if (
  Platform.OS === "android" &&
  UIManager.setLayoutAnimationEnabledExperimental
) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

type FAQ = { q: string; a: string };

const FAQS: FAQ[] = [
  {
    q: "Why won't my PortTag connect?",
    a: "Make sure Bluetooth is turned on. Make sure the tracker is activated. Stay within range, usually 10–50 metres. Restart Bluetooth and try again.",
  },
  {
    q: "How far does PortTag work?",
    a: "PortTag usually works within 10–50 metres, depending on walls, bags, and your environment.",
  },
  {
    q: "How do I replace the battery?",
    a: "Open the case, remove the old battery, and replace it with a small coin-shaped CR2032 battery. These can be found in most shops.",
  },
  {
    q: "How long does the battery last?",
    a: "Usually 6–12 months depending on use.",
  },
  {
    q: "Why won't my PortTag make a sound?",
    a: "Make sure you are within range. Check the battery. Reconnect the tracker in the app.",
  },
  {
    q: "Can I track my item from anywhere?",
    a: "No. PortTag uses Bluetooth. You can track it when nearby and see the last known location in the app.",
  },
  {
    q: "Does PortTag work with iPhone and Android?",
    a: "Yes, as long as the tracking app supports both iPhone and Android.",
  },
  {
    q: "Is PortTag waterproof?",
    a: "PortTag is splash resistant, but not fully waterproof.",
  },
  {
    q: "Can multiple people connect to one tracker?",
    a: "PortTag usually connects to one phone at a time. If it is connected to a new phone, it may disconnect from the previous phone.",
  },
];

const SUPPORT_EMAIL = "support.porttag@gmail.com";

export default function Help() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (i: number) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setOpenIndex(openIndex === i ? null : i);
  };

  const openMail = () => {
    Linking.openURL(`mailto:${SUPPORT_EMAIL}`).catch(() => {});
  };

  return (
    <SafeAreaView style={styles.safe} testID="help-screen">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <Text style={styles.eyebrow}>HELP CENTER</Text>
        <Text style={styles.title}>Frequently asked questions</Text>
        <Text style={styles.subtitle}>
          Quick answers to the most common PortTag questions.
        </Text>

        <View style={styles.faqList}>
          {FAQS.map((item, i) => {
            const isOpen = openIndex === i;
            return (
              <View
                key={i}
                style={[styles.faqItem, isOpen && styles.faqItemOpen]}
                testID={`faq-item-${i}`}
              >
                <TouchableOpacity
                  style={styles.faqHeader}
                  onPress={() => toggle(i)}
                  activeOpacity={0.7}
                  testID={`faq-toggle-${i}`}
                >
                  <Text style={styles.faqQuestion}>{item.q}</Text>
                  <Ionicons
                    name={isOpen ? "remove" : "add"}
                    size={22}
                    color={isOpen ? "#007AFF" : "#0A0A0A"}
                  />
                </TouchableOpacity>
                {isOpen ? (
                  <Text style={styles.faqAnswer}>{item.a}</Text>
                ) : null}
              </View>
            );
          })}
        </View>

        <View style={styles.contactCard} testID="contact-card">
          <View style={styles.contactIconWrap}>
            <Ionicons name="mail-outline" size={22} color="#FFFFFF" />
          </View>
          <Text style={styles.contactTitle}>Still need help?</Text>
          <Text style={styles.contactText}>
            Please check the FAQ before contacting support.
          </Text>
          <TouchableOpacity
            style={styles.contactBtn}
            onPress={openMail}
            activeOpacity={0.85}
            testID="contact-email-button"
          >
            <Ionicons name="mail" size={18} color="#FFFFFF" />
            <Text style={styles.contactBtnText}>{SUPPORT_EMAIL}</Text>
          </TouchableOpacity>
        </View>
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
  faqList: { gap: 10 },
  faqItem: {
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 16,
    paddingHorizontal: 16,
    paddingVertical: 4,
  },
  faqItemOpen: {
    borderColor: "#007AFF",
    backgroundColor: "#F9FBFF",
  },
  faqHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: 14,
    gap: 12,
  },
  faqQuestion: {
    flex: 1,
    fontSize: 15,
    fontWeight: "600",
    color: "#0A0A0A",
    lineHeight: 22,
  },
  faqAnswer: {
    fontSize: 14,
    lineHeight: 22,
    color: "#4B5563",
    paddingBottom: 14,
    paddingRight: 24,
  },
  contactCard: {
    marginTop: 28,
    backgroundColor: "#0A0A0A",
    borderRadius: 24,
    padding: 24,
    alignItems: "flex-start",
  },
  contactIconWrap: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  contactTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#FFFFFF",
    marginBottom: 6,
  },
  contactText: {
    fontSize: 14,
    lineHeight: 20,
    color: "#9CA3AF",
    marginBottom: 16,
  },
  contactBtn: {
    backgroundColor: "#007AFF",
    borderRadius: 999,
    paddingVertical: 12,
    paddingHorizontal: 18,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  contactBtnText: { color: "#FFFFFF", fontSize: 14, fontWeight: "600" },
});
