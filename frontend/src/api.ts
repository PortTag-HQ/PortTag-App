import { Platform } from "react-native";
import * as SecureStore from "expo-secure-store";

const KEY = "porttag_auth_token";

export const tokenStorage = {
  async get(): Promise<string | null> {
    if (Platform.OS === "web") {
      try {
        return typeof localStorage !== "undefined"
          ? localStorage.getItem(KEY)
          : null;
      } catch {
        return null;
      }
    }
    return await SecureStore.getItemAsync(KEY);
  },
  async set(value: string): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof localStorage !== "undefined") localStorage.setItem(KEY, value);
      } catch {}
      return;
    }
    await SecureStore.setItemAsync(KEY, value);
  },
  async clear(): Promise<void> {
    if (Platform.OS === "web") {
      try {
        if (typeof localStorage !== "undefined") localStorage.removeItem(KEY);
      } catch {}
      return;
    }
    await SecureStore.deleteItemAsync(KEY);
  },
};

const BASE_URL = process.env.EXPO_PUBLIC_BACKEND_URL || "";

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

async function request<T = any>(
  path: string,
  options: { method?: string; body?: unknown; auth?: boolean } = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };
  if (options.auth !== false) {
    const token = await tokenStorage.get();
    if (token) headers["Authorization"] = `Bearer ${token}`;
  }
  const res = await fetch(`${BASE_URL}/api${path}`, {
    method: options.method || "GET",
    headers,
    body: options.body ? JSON.stringify(options.body) : undefined,
  });
  const text = await res.text();
  let data: any = null;
  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = { detail: text };
  }
  if (!res.ok) {
    const detail = data?.detail;
    const msg =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((d: any) => d?.msg || JSON.stringify(d)).join(", ")
          : `Request failed (${res.status})`;
    throw new ApiError(msg, res.status);
  }
  return data as T;
}

export const api = {
  register: (email: string, password: string, display_name: string) =>
    request<{ token: string; user: any }>("/auth/register", {
      method: "POST",
      body: { email, password, display_name },
      auth: false,
    }),
  login: (email: string, password: string) =>
    request<{ token: string; user: any }>("/auth/login", {
      method: "POST",
      body: { email, password },
      auth: false,
    }),
  me: () => request<{ id: string; email: string; display_name: string }>("/auth/me"),
  listTags: () => request<any[]>("/tags"),
  createTag: (name: string) =>
    request<any>("/tags", { method: "POST", body: { name } }),
  updateTag: (id: string, name: string) =>
    request<any>(`/tags/${id}`, { method: "PATCH", body: { name } }),
  deleteTag: (id: string) =>
    request<{ ok: boolean }>(`/tags/${id}`, { method: "DELETE" }),
  reportFound: (tag_code: string, message: string) =>
    request<any>("/found", { method: "POST", body: { tag_code, message } }),
  listConversations: () => request<any[]>("/conversations"),
  getConversation: (id: string) => request<any>(`/conversations/${id}`),
  listMessages: (id: string) => request<any[]>(`/conversations/${id}/messages`),
  sendMessage: (id: string, text: string) =>
    request<any>(`/conversations/${id}/messages`, {
      method: "POST",
      body: { text },
    }),
};
