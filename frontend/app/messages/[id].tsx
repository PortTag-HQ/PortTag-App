import { useEffect, useState, useRef, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/auth";
import { api } from "../../src/api";

type Msg = {
  id: string;
  sender_id: string;
  sender_name: string;
  text: string;
  created_at: string;
};

type Conv = {
  id: string;
  tag_code: string;
  tag_name: string;
  other_party_name: string;
  your_role: "owner" | "finder";
};

const formatTime = (iso: string) => {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: "2-digit",
      minute: "2-digit",
    });
  } catch {
    return "";
  }
};

export default function MessageThread() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [conv, setConv] = useState<Conv | null>(null);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [loading, setLoading] = useState(true);
  const [text, setText] = useState("");
  const [sending, setSending] = useState(false);
  const listRef = useRef<FlatList>(null);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    if (!id) return;
    load();
    const t = setInterval(load, 5000); // poll for new messages every 5s
    return () => clearInterval(t);
  }, [authLoading, user, id]);

  const load = async () => {
    if (!id) return;
    try {
      const [c, m] = await Promise.all([
        api.getConversation(id),
        api.listMessages(id),
      ]);
      setConv(c);
      setMessages(m);
    } catch {
      // ignore polling errors
    } finally {
      setLoading(false);
    }
  };

  const send = useCallback(async () => {
    if (!id || !text.trim() || sending) return;
    setSending(true);
    const draft = text.trim();
    setText("");
    try {
      const msg = await api.sendMessage(id, draft);
      setMessages((prev) => [...prev, msg]);
      setTimeout(() => listRef.current?.scrollToEnd({ animated: true }), 50);
    } catch (e: any) {
      setText(draft);
    } finally {
      setSending(false);
    }
  }, [id, text, sending]);

  if (authLoading || loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color="#007AFF" />
      </SafeAreaView>
    );
  }

  if (!conv) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <Text style={styles.emptyText}>Conversation not found</Text>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} testID="thread-screen">
      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        keyboardVerticalOffset={90}
      >
        <View style={styles.topbar}>
          <View style={styles.topbarText}>
            <Text style={styles.topbarName} numberOfLines={1}>
              {conv.other_party_name}
            </Text>
            <Text style={styles.topbarTag} numberOfLines={1}>
              {conv.tag_name} · {conv.tag_code}
            </Text>
          </View>
          <View style={styles.roleBadge}>
            <Text style={styles.roleBadgeText}>
              {conv.your_role === "owner" ? "OWNER" : "FINDER"}
            </Text>
          </View>
        </View>

        <FlatList
          ref={listRef}
          data={messages}
          keyExtractor={(m) => m.id}
          contentContainerStyle={styles.list}
          onContentSizeChange={() =>
            listRef.current?.scrollToEnd({ animated: false })
          }
          renderItem={({ item }) => {
            const mine = item.sender_id === user?.id;
            return (
              <View style={[styles.row, mine && styles.rowMine]}>
                <View
                  style={[styles.bubble, mine ? styles.mine : styles.theirs]}
                  testID={`msg-${item.id}`}
                >
                  <Text
                    style={[
                      styles.bubbleText,
                      mine ? styles.bubbleTextMine : styles.bubbleTextTheirs,
                    ]}
                  >
                    {item.text}
                  </Text>
                  <Text
                    style={[
                      styles.bubbleTime,
                      mine ? styles.timeMine : styles.timeTheirs,
                    ]}
                  >
                    {formatTime(item.created_at)}
                  </Text>
                </View>
              </View>
            );
          }}
        />

        <View style={styles.composer}>
          <TextInput
            style={styles.input}
            placeholder="Type a message…"
            placeholderTextColor="#9CA3AF"
            value={text}
            onChangeText={setText}
            multiline
            testID="thread-input"
          />
          <TouchableOpacity
            style={[styles.sendBtn, (!text.trim() || sending) && { opacity: 0.5 }]}
            onPress={send}
            disabled={!text.trim() || sending}
            testID="thread-send-button"
          >
            <Ionicons name="send" size={18} color="#FFFFFF" />
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { alignItems: "center", justifyContent: "center" },
  emptyText: { color: "#6B7280", fontSize: 14 },
  topbar: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  topbarText: { flex: 1 },
  topbarName: { fontSize: 15, fontWeight: "700", color: "#0A0A0A" },
  topbarTag: { fontSize: 12, color: "#007AFF", marginTop: 2, fontWeight: "600" },
  roleBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: "#F0F7FF",
  },
  roleBadgeText: {
    fontSize: 10,
    fontWeight: "700",
    color: "#007AFF",
    letterSpacing: 1,
  },
  list: { paddingHorizontal: 16, paddingVertical: 16, gap: 8 },
  row: { flexDirection: "row" },
  rowMine: { justifyContent: "flex-end" },
  bubble: {
    maxWidth: "78%",
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 18,
  },
  mine: { backgroundColor: "#007AFF", borderBottomRightRadius: 4 },
  theirs: {
    backgroundColor: "#F3F4F6",
    borderBottomLeftRadius: 4,
  },
  bubbleText: { fontSize: 15, lineHeight: 20 },
  bubbleTextMine: { color: "#FFFFFF" },
  bubbleTextTheirs: { color: "#0A0A0A" },
  bubbleTime: { fontSize: 10, marginTop: 4 },
  timeMine: { color: "rgba(255,255,255,0.7)", textAlign: "right" },
  timeTheirs: { color: "#9CA3AF" },
  composer: {
    flexDirection: "row",
    alignItems: "flex-end",
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 16,
    borderTopWidth: 1,
    borderColor: "#F3F4F6",
    gap: 8,
    backgroundColor: "#FFFFFF",
  },
  input: {
    flex: 1,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 22,
    paddingHorizontal: 14,
    paddingVertical: 10,
    fontSize: 15,
    maxHeight: 120,
  },
  sendBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
  },
});
