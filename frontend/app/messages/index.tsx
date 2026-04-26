import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../../src/auth";
import { api } from "../../src/api";

type Conv = {
  id: string;
  tag_code: string;
  tag_name: string;
  other_party_name: string;
  your_role: "owner" | "finder";
  last_message: string | null;
  last_message_at: string | null;
  created_at: string;
};

const formatTime = (iso?: string | null) => {
  if (!iso) return "";
  try {
    const d = new Date(iso);
    const now = new Date();
    const sameDay = d.toDateString() === now.toDateString();
    return sameDay
      ? d.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
      : d.toLocaleDateString([], { day: "numeric", month: "short" });
  } catch {
    return "";
  }
};

export default function MessagesList() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [convs, setConvs] = useState<Conv[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      router.replace("/auth");
      return;
    }
    load();
  }, [authLoading, user]);

  const load = async () => {
    try {
      const data = await api.listConversations();
      setConvs(data);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, []);

  if (authLoading || loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} testID="messages-screen">
      <View style={styles.header}>
        <Text style={styles.eyebrow}>INBOX</Text>
        <Text style={styles.title}>Messages</Text>
        <Text style={styles.subtitle}>
          Coordinate with finders or owners to return lost items.
        </Text>
      </View>

      <FlatList
        data={convs}
        keyExtractor={(c) => c.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="chatbubbles-outline" size={36} color="#D1D5DB" />
            <Text style={styles.emptyText}>No messages yet</Text>
            <Text style={styles.emptySub}>
              When someone finds your tag — or you find someone else's — chats
              will appear here.
            </Text>
            <TouchableOpacity
              style={styles.foundCta}
              onPress={() => router.push("/found")}
            >
              <Ionicons name="search" size={16} color="#FFFFFF" />
              <Text style={styles.foundCtaText}>I found a PortTag</Text>
            </TouchableOpacity>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/messages/${item.id}`)}
            activeOpacity={0.85}
            testID={`conv-${item.id}`}
          >
            <View
              style={[
                styles.avatar,
                {
                  backgroundColor:
                    item.your_role === "owner" ? "#007AFF" : "#0A0A0A",
                },
              ]}
            >
              <Ionicons
                name={item.your_role === "owner" ? "person" : "search"}
                size={18}
                color="#FFFFFF"
              />
            </View>
            <View style={{ flex: 1 }}>
              <View style={styles.cardTop}>
                <Text style={styles.cardName} numberOfLines={1}>
                  {item.other_party_name}
                </Text>
                <Text style={styles.time}>
                  {formatTime(item.last_message_at || item.created_at)}
                </Text>
              </View>
              <Text style={styles.cardTag} numberOfLines={1}>
                {item.tag_name} · {item.tag_code}
              </Text>
              <Text style={styles.cardPreview} numberOfLines={1}>
                {item.last_message || "No messages yet"}
              </Text>
            </View>
          </TouchableOpacity>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { alignItems: "center", justifyContent: "center" },
  header: { paddingHorizontal: 24, paddingTop: 16, paddingBottom: 16 },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#007AFF",
    letterSpacing: 1.2,
  },
  title: { fontSize: 26, fontWeight: "800", color: "#0A0A0A", marginTop: 4 },
  subtitle: {
    marginTop: 6,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  list: { paddingHorizontal: 16, paddingBottom: 40, gap: 4 },
  empty: { alignItems: "center", paddingTop: 60, gap: 8, paddingHorizontal: 24 },
  emptyText: { fontSize: 16, fontWeight: "700", color: "#0A0A0A" },
  emptySub: {
    fontSize: 13,
    color: "#9CA3AF",
    textAlign: "center",
    lineHeight: 18,
  },
  foundCta: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#007AFF",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 999,
    marginTop: 16,
  },
  foundCtaText: { color: "#FFFFFF", fontWeight: "600", fontSize: 14 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 14,
  },
  avatar: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: "center",
    justifyContent: "center",
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardName: { fontSize: 15, fontWeight: "700", color: "#0A0A0A", flex: 1 },
  time: { fontSize: 12, color: "#9CA3AF", marginLeft: 8 },
  cardTag: { fontSize: 12, color: "#007AFF", fontWeight: "600", marginTop: 2 },
  cardPreview: { fontSize: 13, color: "#6B7280", marginTop: 4 },
});
