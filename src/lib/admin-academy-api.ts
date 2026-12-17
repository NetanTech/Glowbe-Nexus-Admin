import { apiFetch, readAccessToken } from "@/lib/auth-api";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";

export type AdminCourse = {
  id: string;
  title: string;
  level: string;
  levelRank: number | null;
  price: number;
  renewalPrice: number | null;
  currency: "NGN" | "USD";
  accessType: "lifetime" | "days";
  accessDays: number | null;
  youtubePlaylistUrl: string;
  videoIds: string[];
  activeViewers: number;
  viewerWarning: boolean;
};

export type AccessQueueItem = {
  purchaseId: string;
  reference: string;
  buyerName: string;
  buyerEmail: string;
  googleEmail: string | null;
  courseId: string;
  courseTitle: string;
  unlockedCourses: {
    id: string;
    title: string;
    playlistUrl: string;
    videoIds: string[];
  }[];
  amount: number;
  currency: string;
  isRenewal: boolean;
  accessStatus: string | null;
  paidAt: string;
  expiresAt: string | null;
  grantedAt: string | null;
  removedAt: string | null;
};

export async function fetchAdminCourses() {
  const payload = await apiFetch<{ courses: AdminCourse[] }>("/api/admin/academy/courses");
  return payload.data?.courses ?? [];
}

export type AcademySettings = {
  smmEmail: string;
  smmEmailFrom: "admin" | "env" | "unset";
};

export type AdminPreview = {
  id: string;
  title: string;
  youtubeVideoId: string;
  sortOrder: number;
  active: boolean;
};

export async function updateAdminCourse(
  courseId: string,
  body: {
    price?: number;
    renewalPrice?: number | null;
    youtubePlaylistUrl?: string;
    videoIds?: string[];
  }
) {
  const payload = await apiFetch<{ course: AdminCourse }>(
    `/api/admin/academy/courses/${encodeURIComponent(courseId)}`,
    { method: "PATCH", body }
  );
  return payload.data?.course;
}

export async function fetchPendingAccess() {
  const payload = await apiFetch<{ items: AccessQueueItem[] }>("/api/admin/academy/access/pending");
  return payload.data?.items ?? [];
}

export async function fetchExpiredAccess() {
  const payload = await apiFetch<{ items: AccessQueueItem[] }>("/api/admin/academy/access/expired");
  return payload.data?.items ?? [];
}

export async function markAccessGranted(purchaseId: string) {
  const payload = await apiFetch<{ item: AccessQueueItem }>(
    `/api/admin/academy/access/${encodeURIComponent(purchaseId)}/grant`,
    { method: "POST", body: {} }
  );
  return payload.data?.item;
}

export async function markAccessRemoved(purchaseId: string) {
  const payload = await apiFetch<{ item: AccessQueueItem }>(
    `/api/admin/academy/access/${encodeURIComponent(purchaseId)}/remove`,
    { method: "POST", body: {} }
  );
  return payload.data?.item;
}

export async function fetchAcademySettings() {
  const payload = await apiFetch<AcademySettings>("/api/admin/academy/settings");
  return (
    payload.data ?? {
      smmEmail: "",
      smmEmailFrom: "unset" as const,
    }
  );
}

export async function saveAcademySettings(smmEmail: string) {
  const payload = await apiFetch<AcademySettings>("/api/admin/academy/settings", {
    method: "PATCH",
    body: { smmEmail },
  });
  if (!payload.data) throw new Error(payload.message || "Could not save settings");
  return payload.data;
}

export async function fetchAdminPreviews() {
  const payload = await apiFetch<{ previews: AdminPreview[] }>("/api/admin/academy/previews");
  return payload.data?.previews ?? [];
}

export async function saveAdminPreviews(
  previews: {
    id?: string;
    title: string;
    youtubeVideoId: string;
    sortOrder: number;
    active: boolean;
  }[]
) {
  const payload = await apiFetch<{ previews: AdminPreview[] }>("/api/admin/academy/previews", {
    method: "PUT",
    body: { previews },
  });
  return payload.data?.previews ?? [];
}

export async function downloadBuyersCsv(courseId?: string) {
  const token = readAccessToken();
  const qs = courseId ? `?courseId=${encodeURIComponent(courseId)}` : "";
  const response = await fetch(`${API_URL}/api/admin/academy/buyers.csv${qs}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Could not export CSV");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "academy-buyers.csv";
  a.click();
  URL.revokeObjectURL(url);
}
