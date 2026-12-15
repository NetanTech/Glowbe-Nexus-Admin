const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:3006";

const ACCESS_KEY = "glowbe_admin_access_token";
const REFRESH_KEY = "glowbe_admin_refresh_token";
const PRE2FA_KEY = "glowbe_admin_pre2fa";

export const USER_UPDATED_EVENT = "glowbe-admin:user-updated";

export type AuthResponse<T = unknown> = {
  success: boolean;
  message?: string;
  field?: string;
  data?: T;
};

export type CurrentUser = {
  user_id: string;
  name: string;
  email: string;
  role: string;
  phone_number: string | null;
  profile_picture: string | null;
  email_verified: boolean;
  totp_enabled?: boolean;
};

let cachedUser: CurrentUser | null = null;

export function getCachedUser() {
  return cachedUser;
}

export class AuthApiError extends Error {
  status: number;
  payload: AuthResponse;

  constructor(status: number, payload: AuthResponse) {
    super(payload.message || "Request failed");
    this.status = status;
    this.payload = payload;
  }
}

async function parse<T>(response: Response) {
  const payload = (await response.json().catch(() => ({
    success: false,
    message: "Unexpected server response",
  }))) as AuthResponse<T>;
  if (!response.ok || payload.success === false) throw new AuthApiError(response.status, payload);
  return payload;
}

export async function authRequest<T>(path: string, body?: unknown) {
  const response = await fetch(`${API_URL}${path}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body ?? {}),
  });
  return parse<T>(response);
}

export function saveSession(accessToken: string, refreshToken: string) {
  localStorage.setItem(ACCESS_KEY, accessToken);
  localStorage.setItem(REFRESH_KEY, refreshToken);
}

export function readAccessToken() {
  if (typeof window === "undefined") return "";
  return localStorage.getItem(ACCESS_KEY) || "";
}

export function clearSession() {
  localStorage.removeItem(ACCESS_KEY);
  localStorage.removeItem(REFRESH_KEY);
  cachedUser = null;
}

export function savePre2fa(pre2faToken: string, email: string) {
  sessionStorage.setItem(PRE2FA_KEY, JSON.stringify({ pre2faToken, email }));
}

export function readPre2fa(): { pre2faToken: string; email: string } | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = sessionStorage.getItem(PRE2FA_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { pre2faToken?: string; email?: string };
    if (!parsed.pre2faToken) return null;
    return { pre2faToken: parsed.pre2faToken, email: parsed.email || "" };
  } catch {
    return null;
  }
}

export function clearPre2fa() {
  sessionStorage.removeItem(PRE2FA_KEY);
}

let refreshing: Promise<string | null> | null = null;

function refreshAccessToken() {
  refreshing ??= (async () => {
    const refreshToken = localStorage.getItem(REFRESH_KEY);
    if (!refreshToken) return null;
    try {
      const payload = await authRequest<{ accessToken: string }>("/api/auth/refresh", { refreshToken });
      const token = payload.data?.accessToken ?? null;
      if (token) localStorage.setItem(ACCESS_KEY, token);
      return token;
    } catch {
      clearSession();
      return null;
    } finally {
      refreshing = null;
    }
  })();
  return refreshing;
}

export async function apiFetch<T>(path: string, init: { method?: string; body?: unknown } = {}) {
  const send = (token: string) =>
    fetch(`${API_URL}${path}`, {
      method: init.method ?? "GET",
      headers: {
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
        ...(init.body !== undefined ? { "Content-Type": "application/json" } : {}),
      },
      body: init.body === undefined ? undefined : JSON.stringify(init.body),
    });

  let response = await send(readAccessToken());
  if (response.status === 401) {
    const token = await refreshAccessToken();
    if (token) response = await send(token);
  }
  return parse<T>(response);
}

export function notifyUserUpdated(user: CurrentUser) {
  cachedUser = user;
  window.dispatchEvent(new CustomEvent<CurrentUser>(USER_UPDATED_EVENT, { detail: user }));
}

export async function fetchCurrentUser() {
  if (!readAccessToken()) {
    cachedUser = null;
    return null;
  }
  try {
    const payload = await apiFetch<{ user?: CurrentUser }>("/api/auth/me");
    cachedUser = payload.data?.user ?? null;
    return cachedUser;
  } catch {
    return cachedUser;
  }
}

export function assertAdmin(user: CurrentUser | null | undefined) {
  return Boolean(user && user.role === "admin");
}

export async function verifyTwoFaLogin(pre2faToken: string, code: string) {
  const response = await fetch(`${API_URL}/api/auth/2fa/verify-login`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${pre2faToken}`,
    },
    body: JSON.stringify({ code }),
  });
  return parse<{ accessToken: string; refreshToken: string; user?: CurrentUser }>(response);
}

export function googleAuthStartUrl(next = "/dashboard") {
  const params = new URLSearchParams({
    next,
    audience: "admin",
  });
  return `${API_URL}/api/auth/google?${params.toString()}`;
}

export function initialsFromName(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "GN";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export function getApiUrl() {
  return API_URL;
}
