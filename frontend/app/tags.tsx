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

  // form state shared by add/edit
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingTag, setEditingTag] = useState<Tag | null>(null); // null = add mode
  const [nameInput, setNameInput] = useState("");
  const [busy, setBusy] = useState(false);

  // delete confirmation
  const [deleteTarget, setDeleteTarget] = useState<Tag | null>(null);
  const [deleting, setDeleting] = useState(false);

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

  const openAdd = () => {
    setEditingTag(null);
    setNameInput("");
    setEditorOpen(true);
  };

  const openEdit = (t: Tag) => {
    setEditingTag(t);
    setNameInput(t.name);
    setEditorOpen(true);
  };

  const closeEditor = () => {
    setEditorOpen(false);
    setEditingTag(null);
    setNameInput("");
  };

  const submitEditor = async () => {
    const name = nameInput.trim();
    if (!name) return;
    setBusy(true);
    try {
      if (editingTag) {
        const updated = await api.updateTag(editingTag.id, name);
        setTags((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
      } else {
        const created = await api.createTag(name);
        setTags((prev) => [created, ...prev]);
      }
      closeEditor();
    } catch (e: any) {
      Alert.alert("Error", e.message || "Could not save tag");
    } finally {
      setBusy(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.deleteTag(deleteTarget.id);
      setTags((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (e: any) {
      Alert.alert("Error", e.message || "Could not delete tag");
    } finally {
      setDeleting(false);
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
        <View style={{ flex: 1 }}>
          <Text style={styles.eyebrow}>YOUR TAGS</Text>
          <Text style={styles.title}>My PortTags</Text>
        </View>
        <TouchableOpacity
          style={styles.addBtn}
          onPress={openAdd}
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
              <Text style={styles.tagName} numberOfLines={1}>
                {item.name}
              </Text>
              <Text style={styles.tagCode}>{item.code}</Text>
            </View>
            <TouchableOpacity
              style={styles.iconBtn}
              onPress={() => openEdit(item)}
              testID={`tag-edit-${item.code}`}
              hitSlop={8}
            >
              <Ionicons name="pencil" size={18} color="#0A0A0A" />
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.iconBtn, styles.iconBtnDanger]}
              onPress={() => setDeleteTarget(item)}
              testID={`tag-delete-${item.code}`}
              hitSlop={8}
            >
              <Ionicons name="trash-outline" size={18} color="#DC2626" />
            </TouchableOpacity>
          </View>
        )}
      />

      {/* Add / Edit modal */}
      <Modal
        visible={editorOpen}
        transparent
        animationType="slide"
        onRequestClose={closeEditor}
      >
        <KeyboardAvoidingView
          style={styles.modalBackdrop}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modalSheet}>
            <View style={styles.handle} />
            <Text style={styles.modalTitle}>
              {editingTag ? "Rename PortTag" : "Register a new PortTag"}
            </Text>
            <Text style={styles.modalSub}>
              {editingTag
                ? `Update the name for ${editingTag.code}.`
                : "Give it a name so you can recognise it later."}
            </Text>
            <TextInput
              style={styles.input}
              placeholder="e.g. Keys, Backpack, Laptop bag"
              placeholderTextColor="#9CA3AF"
              value={nameInput}
              onChangeText={setNameInput}
              autoFocus
              testID="tag-name-input"
            />
            <TouchableOpacity
              style={[styles.modalSubmit, busy && { opacity: 0.6 }]}
              onPress={submitEditor}
              disabled={busy || !nameInput.trim()}
              testID="tag-name-submit"
            >
              {busy ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.modalSubmitText}>
                  {editingTag ? "Save changes" : "Generate code"}
                </Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity style={styles.modalCancel} onPress={closeEditor}>
              <Text style={styles.modalCancelText}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </KeyboardAvoidingView>
      </Modal>

      {/* Delete confirmation modal */}
      <Modal
        visible={!!deleteTarget}
        transparent
        animationType="fade"
        onRequestClose={() => setDeleteTarget(null)}
      >
        <View style={styles.confirmBackdrop}>
          <View style={styles.confirmCard}>
            <View style={styles.confirmIconWrap}>
              <Ionicons name="trash" size={22} color="#FFFFFF" />
            </View>
            <Text style={styles.confirmTitle}>Delete this PortTag?</Text>
            <Text style={styles.confirmText}>
              {deleteTarget
                ? `"${deleteTarget.name}" (${deleteTarget.code}) will be removed. Anyone who finds the physical tag will no longer be able to message you through it.`
                : ""}
            </Text>
            <TouchableOpacity
              style={[styles.confirmDelete, deleting && { opacity: 0.6 }]}
              onPress={confirmDelete}
              disabled={deleting}
              testID="tag-delete-confirm"
            >
              {deleting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.confirmDeleteText}>Yes, delete</Text>
              )}
            </TouchableOpacity>
            <TouchableOpacity
              style={styles.confirmCancel}
              onPress={() => setDeleteTarget(null)}
              disabled={deleting}
            >
              <Text style={styles.confirmCancelText}>Keep tag</Text>
            </TouchableOpacity>
          </View>
        </View>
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
    marginBottom: 4,
  },
  list: { paddingHorizontal: 24, paddingBottom: 40, gap: 10 },
  tagCard: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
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
  iconBtn: {
    width: 36,
    height: 36,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
    alignItems: "center",
    justifyContent: "center",
  },
  iconBtnDanger: {
    backgroundColor: "#FEF2F2",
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
  confirmBackdrop: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    alignItems: "center",
    justifyContent: "center",
    padding: 24,
  },
  confirmCard: {
    width: "100%",
    maxWidth: 400,
    backgroundColor: "#FFFFFF",
    borderRadius: 24,
    padding: 24,
    alignItems: "center",
  },
  confirmIconWrap: {
    width: 56,
    height: 56,
    borderRadius: 16,
    backgroundColor: "#DC2626",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 14,
  },
  confirmTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#0A0A0A",
    marginBottom: 8,
    textAlign: "center",
  },
  confirmText: {
    fontSize: 14,
    color: "#6B7280",
    lineHeight: 20,
    textAlign: "center",
    marginBottom: 20,
  },
  confirmDelete: {
    backgroundColor: "#DC2626",
    borderRadius: 999,
    paddingVertical: 14,
    paddingHorizontal: 24,
    width: "100%",
    alignItems: "center",
  },
  confirmDeleteText: { color: "#FFFFFF", fontSize: 16, fontWeight: "600" },
  confirmCancel: { paddingVertical: 14 },
  confirmCancelText: { color: "#6B7280", fontSize: 14, fontWeight: "500" },
});
