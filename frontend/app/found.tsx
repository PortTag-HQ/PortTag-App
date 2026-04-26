import { useState } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/auth";
import { api } from "../src/api";

export default function FoundScreen() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [code, setCode] = useState("");
  const [message, setMessage] = useState(
    "Hi! I think I found your PortTag. Where would you like to meet to return it?"
  );
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (authLoading)
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color="#007AFF" />
      </SafeAreaView>
    );

  if (!user) {
    router.replace("/auth");
    return null;
  }

  const submit = async () => {
    setError(null);
    setBusy(true);
    try {
      const conv = await api.reportFound(code.trim().toUpperCase(), message);
      router.replace(`/messages/${conv.id}`);
    } catch (e: any) {
      setError(e.message || "Could not start conversation");
    } finally {
      setBusy(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe} testID="found-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
        >
          <View style={styles.iconWrap}>
            <Ionicons name="search" size={28} color="#FFFFFF" />
          </View>
          <Text style={styles.title}>Found someone's PortTag?</Text>
          <Text style={styles.subtitle}>
            Enter the code printed on the tag to start a private chat with the
            owner. Your email stays hidden.
          </Text>

          <View style={styles.field}>
            <Text style={styles.label}>Tag code</Text>
            <TextInput
              style={styles.input}
              placeholder="PT-XXXXXX"
              placeholderTextColor="#9CA3AF"
              value={code}
              onChangeText={(v) => setCode(v.toUpperCase())}
              autoCapitalize="characters"
              autoCorrect={false}
              testID="found-code-input"
            />
          </View>

          <View style={styles.field}>
            <Text style={styles.label}>Your first message</Text>
            <TextInput
              style={[styles.input, styles.textarea]}
              value={message}
              onChangeText={setMessage}
              multiline
              numberOfLines={4}
              testID="found-message-input"
            />
          </View>

          {error ? <Text style={styles.error}>{error}</Text> : null}

          <TouchableOpacity
            style={[styles.submit, busy && { opacity: 0.6 }]}
            onPress={submit}
            disabled={busy || !code.trim() || !message.trim()}
            testID="found-submit-button"
          >
            {busy ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Text style={styles.submitText}>Send message to owner</Text>
                <Ionicons name="send" size={18} color="#FFFFFF" />
              </>
            )}
          </TouchableOpacity>

          <View style={styles.tip}>
            <Ionicons name="shield-checkmark" size={16} color="#007AFF" />
            <Text style={styles.tipText}>
              Be safe: meet in a public place. Never share personal info you're
              uncomfortable with.
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { alignItems: "center", justifyContent: "center" },
  scroll: { padding: 24, paddingBottom: 40 },
  iconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 16,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0A0A0A",
    letterSpacing: 0.3,
  },
  subtitle: {
    fontSize: 15,
    color: "#6B7280",
    lineHeight: 22,
    marginTop: 6,
    marginBottom: 24,
  },
  field: { marginBottom: 14 },
  label: { fontSize: 13, fontWeight: "600", color: "#374151", marginBottom: 6 },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    color: "#0A0A0A",
    backgroundColor: "#FFFFFF",
  },
  textarea: {
    minHeight: 100,
    textAlignVertical: "top",
  },
  error: { color: "#DC2626", fontSize: 13, marginBottom: 8 },
  submit: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingVertical: 16,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
    marginTop: 4,
  },
  submitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  tip: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginTop: 24,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#F0F7FF",
  },
  tipText: { flex: 1, color: "#0A0A0A", fontSize: 12, lineHeight: 18 },
});
