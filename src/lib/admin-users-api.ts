import { apiFetch, readAccessToken } from "@/lib/auth-api";
import type { AdminUser } from "@/app/(dashboard)/users/components/users-data";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";

export type UsersMeta = {
  total: number;
  frozen: number;
  investors: number;
  buyers: number;
};

export async function fetchAdminUsers(params?: {
  q?: string;
  status?: string;
  segment?: string;
}) {
  const qs = new URLSearchParams();
  if (params?.q) qs.set("q", params.q);
  if (params?.status && params.status !== "all") qs.set("status", params.status);
  if (params?.segment && params.segment !== "all") qs.set("segment", params.segment);
  qs.set("limit", "100");
  const path = `/api/admin/users${qs.toString() ? `?${qs}` : ""}`;
  const payload = await apiFetch<{ users: AdminUser[]; meta: UsersMeta }>(path);
  return {
    users: payload.data?.users ?? [],
    meta: payload.data?.meta ?? { total: 0, frozen: 0, investors: 0, buyers: 0 },
  };
}

export async function fetchAdminUser(userId: string) {
  const payload = await apiFetch<{ user: AdminUser }>(
    `/api/admin/users/${encodeURIComponent(userId)}`
  );
  return payload.data?.user ?? null;
}

export async function updateUserStatus(
  userId: string,
  accountStatus: "active" | "suspended" | "banned",
  reason?: string
) {
  return apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
    method: "PATCH",
    body: { accountStatus, reason },
  });
}

export async function adjustUserWallet(
  userId: string,
  body: {
    currency: "USD" | "NGN";
    direction: "credit" | "debit";
    amount: number;
    reason: string;
  }
) {
  return apiFetch(`/api/admin/users/${encodeURIComponent(userId)}/wallet-adjust`, {
    method: "POST",
    body,
  });
}

export async function downloadUsersCsv() {
  const token = readAccessToken();
  const response = await fetch(`${API_URL}/api/admin/users/export/csv`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!response.ok) throw new Error("Could not export users CSV");
  const blob = await response.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "users.csv";
  a.click();
  URL.revokeObjectURL(url);
}

export type DashboardOverview = {
  usdNgnRate: number;
  kpis: {
    users: number;
    activeUsers: number;
    frozenUsers: number;
    activeInvestments: number;
    investmentPrincipalUsd: number;
    coursePurchases: number;
  };
  attention: {
    id: string;
    label: string;
    detail: string;
    count: number;
    href: string;
    tone: "warning" | "danger" | "neutral";
    icon: "money-send" | "shield" | "timer" | "crown" | "messages";
  }[];
};

export async function fetchDashboardOverview() {
  const payload = await apiFetch<DashboardOverview>("/api/admin/dashboard/overview");
  return payload.data!;
}
