import { useEffect, useState, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  SafeAreaView,
  TouchableOpacity,
  FlatList,
  Modal,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
  Alert,
  RefreshControl,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { useAuth } from "../src/auth";
import { api } from "../src/api";

type Tag = { id: string; code: string; name: string; created_at: string };

export default function MyTags() {
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const [tags, setTags] = useState<Tag[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [adding, setAdding] = useState(false);
  const [newName, setNewName] = useState("");
  const [busy, setBusy] = useState(false);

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
      const data = await api.listTags();
      setTags(data);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Could not load tags");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    load();
  }, []);

  const addTag = async () => {
    if (!newName.trim()) return;
    setBusy(true);
    try {
      const t = await api.createTag(newName.trim());
      setTags((prev) => [t, ...prev]);
      setNewName("");
      setAdding(false);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Could not create tag");
    } finally {
      setBusy(false);
    }
  };

  if (authLoading || loading) {
    return (
      <SafeAreaView style={[styles.safe, styles.center]}>
        <ActivityIndicator color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safe} testID="tags-screen">
      <View style={styles.header}>
        <View>
          <Text style={styles.eyebrow}>YOUR TAGS</Text>
          <Text style={styles.title}>My PortTags</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={() => setAdding(true)}
          testID="add-tag-button"
        >
          <Ionicons name="add" size={22} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <Text style={styles.subtitle}>
        Each tag has a unique code. Print it on your physical PortTag — finders
        can use it to message you if your item is lost.
      </Text>

      <FlatList
        data={tags}
        keyExtractor={(t) => t.id}
        contentContainerStyle={styles.list}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="pricetag-outline" size={36} color="#D1D5DB" />
            <Text style={styles.emptyText}>No tags yet</Text>
            <Text style={styles.emptySub}>
              Tap + to register your first PortTag.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tagCard} testID={`tag-${item.code}`}>
            <View style={styles.tagBadge}>
              <Ionicons name="locate" size={20} color="#FFFFFF" />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.tagName}>{item.name}</Text>
              <Text style={styles.tagCode}>{item.code}</Text>
            </View>
          </View>
        )}
      />

      <Modal
        visible={adding}
        transparent
        animationType="slide"
        onRequestClose={() => setAdding(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalSheet}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>Register a new PortTag</Text>
            <Text style={styles.modalSub}>
              Give it a name so you can recognise it later.
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Keys, Backpack, Laptop bag"
              placeholderTextColor="#9CA3AF"
              value={newName}
              onChangeText={setNewName}
              autoFocus
              testID="new-tag-input"
            />
            <TouchableOpacity
              style={[styles.modalSubmit, busy && { opacity: 0.6 }]}
              onPress={addTag}
              disabled={busy}
              testID="new-tag-submit"
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.modalSubmitText}>Generate code</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.modalCancel}
              onPress={() => {
                setNewName("");
                setAdding(false);
              }}
            >
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { alignItems: "center", justifyContent: "center" },
  header: {
    paddingHorizontal: 24,
    paddingTop: 16,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-between",
  },
  eyebrow: {
    fontSize: 12,
    fontWeight: "700",
    color: "#007AFF",
    letterSpacing: 1.2,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: "#0A0A0A",
    marginTop: 4,
  },
  subtitle: {
    paddingHorizontal: 24,
    paddingTop: 8,
    paddingBottom: 16,
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
  },
  addBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#007AFF",
    alignItems: "center",
    justifyContent: "center",
  },
  list: { paddingHorizontal: 24, paddingBottom: 40, gap: 10 },
  tagCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 14,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
  },
  tagBadge: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: "#0A0A0A",
    alignItems: "center",
    justifyContent: "center",
  },
  tagName: { fontSize: 16, fontWeight: "700", color: "#0A0A0A" },
  tagCode: {
    fontSize: 13,
    color: "#007AFF",
    marginTop: 2,
    letterSpacing: 0.5,
    fontWeight: "600",
  },
  empty: { alignItems: "center", paddingTop: 60, gap: 8 },
  emptyText: { fontSize: 16, fontWeight: "600", color: "#0A0A0A" },
  emptySub: { fontSize: 13, color: "#9CA3AF", textAlign: "center" },
  modalBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "flex-end",
  },
  modalSheet: {
    backgroundColor: "#FFFFFF",
    borderTopLeftRadius: 28,
    borderTopRightRadius: 28,
    paddingHorizontal: 24,
    paddingTop: 12,
    paddingBottom: 32,
  },
  handle: {
    width: 36,
    height: 4,
    borderRadius: 2,
    backgroundColor: "#E5E7EB",
    alignSelf: "center",
    marginBottom: 18,
  },
  modalTitle: { fontSize: 20, fontWeight: "800", color: "#0A0A0A" },
  modalSub: {
    fontSize: 14,
    color: "#6B7280",
    marginTop: 6,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 12,
    paddingVertical: 14,
    paddingHorizontal: 14,
    fontSize: 16,
    marginBottom: 12,
  },
  modalSubmit: {
    backgroundColor: "#0A0A0A",
    borderRadius: 999,
    paddingVertical: 14,
    alignItems: "center",
  },
  modalSubmitText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  modalCancel: { alignItems: "center", paddingVertical: 14 },
  modalCancelText: { color: "#6B7280", fontSize: 14 },
});
