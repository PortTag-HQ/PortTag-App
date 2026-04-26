import {
  Text,
  View,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
  Image,
  Linking,
} from "react-native";
import { Ionicons } from "@expo/vector-icons";

const LIFESTYLE_IMAGE =
  "https://images.pexels.com/photos/7657609/pexels-photo-7657609.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=650&w=940";

const APP_STORE_URL = "https://apps.apple.com/";
const GOOGLE_PLAY_URL = "https://play.google.com/store";

export default function Tracking() {
  const open = (url: string) => Linking.openURL(url).catch(() => {});

  return (
    <SafeAreaView style={styles.safe} testID="tracking-screen">
      <ScrollView
        contentContainerStyle={styles.scroll}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.heroWrap}>
          <Image
            source={{ uri: LIFESTYLE_IMAGE }}
            style={styles.heroImage}
            resizeMode="cover"
          />
        </View>

        <Text style={styles.eyebrow}>TRACKING APP</Text>
        <Text style={styles.title}>Get the PortTag app</Text>
        <Text style={styles.subtitle}>
          Download the official tracking app to pair, locate and ring your
          PortTag from your phone.
        </Text>

        <View style={styles.buttons}>
          <TouchableOpacity
            style={styles.storeBtn}
            activeOpacity={0.85}
            onPress={() => open(APP_STORE_URL)}
            testID="appstore-button"
          >
            <Ionicons name="logo-apple" size={26} color="#FFFFFF" />
            <View>
              <Text style={styles.storeSmall}>Download on the</Text>
              <Text style={styles.storeBig}>App Store</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.storeBtn, styles.storeBtnBlue]}
            activeOpacity={0.85}
            onPress={() => open(GOOGLE_PLAY_URL)}
            testID="googleplay-button"
          >
            <Ionicons name="logo-google-playstore" size={24} color="#FFFFFF" />
            <View>
              <Text style={styles.storeSmall}>Get it on</Text>
              <Text style={styles.storeBig}>Google Play</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.notice} testID="bluetooth-notice">
          <Ionicons name="bluetooth" size={20} color="#007AFF" />
          <Text style={styles.noticeText}>
            PortTag uses Bluetooth tracking. For live tracking, Bluetooth must
            be turned on and your item must be nearby.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  scroll: { padding: 24, paddingBottom: 40 },
  heroWrap: {
    height: 200,
    borderRadius: 24,
    overflow: "hidden",
    backgroundColor: "#F9FAFB",
    marginBottom: 24,
  },
  heroImage: { width: "100%", height: "100%" },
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
  buttons: { gap: 12 },
  storeBtn: {
    backgroundColor: "#0A0A0A",
    borderRadius: 16,
    paddingVertical: 14,
    paddingHorizontal: 20,
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
  },
  storeBtnBlue: { backgroundColor: "#007AFF" },
  storeSmall: { color: "#FFFFFF", fontSize: 11, opacity: 0.85 },
  storeBig: { color: "#FFFFFF", fontSize: 18, fontWeight: "700" },
  notice: {
    marginTop: 28,
    padding: 16,
    borderRadius: 16,
    backgroundColor: "#F0F7FF",
    borderWidth: 1,
    borderColor: "#DCEBFF",
    flexDirection: "row",
    gap: 12,
    alignItems: "flex-start",
  },
  noticeText: {
    flex: 1,
    fontSize: 14,
    lineHeight: 20,
    color: "#0A0A0A",
  },
});
