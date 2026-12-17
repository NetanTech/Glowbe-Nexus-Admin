import { apiFetch } from "@/lib/auth-api";

export type AdminNotification = {
  id: string;
  title: string;
  body: string;
  createdAt: string;
  unread: boolean;
  icon: "money-send" | "money-change" | "shield" | "crown" | "messages";
  href: string | null;
};

export type AdminNotifPrefs = Record<string, boolean>;

export async function fetchAdminNotifications() {
  const payload = await apiFetch<{ notifications: AdminNotification[] }>("/api/admin/notifications");
  return payload.data?.notifications ?? [];
}

export async function markAdminNotificationRead(id: string) {
  await apiFetch(`/api/admin/notifications/${encodeURIComponent(id)}/read`, { method: "POST", body: {} });
}

export async function markAllAdminNotificationsRead() {
  await apiFetch("/api/admin/notifications/read-all", { method: "POST", body: {} });
}

export async function fetchAdminNotificationPrefs() {
  const payload = await apiFetch<{ preferences: AdminNotifPrefs }>("/api/admin/notifications/preferences");
  return payload.data?.preferences ?? {};
}

export async function saveAdminNotificationPrefs(preferences: AdminNotifPrefs) {
  const payload = await apiFetch<{ preferences: AdminNotifPrefs }>("/api/admin/notifications/preferences", {
    method: "PUT",
    body: { preferences },
  });
  if (!payload.data?.preferences) throw new Error(payload.message || "Could not save preferences");
  return payload.data.preferences;
}

export function adminNotificationTime(iso: string) {
  const mins = Math.max(0, Math.round((Date.now() - new Date(iso).getTime()) / 60000));
  if (mins < 1) return "Just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  if (days === 1) return "Yesterday";
  return `${days}d ago`;
}
