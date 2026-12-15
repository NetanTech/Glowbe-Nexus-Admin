"use client";

import { useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  assertAdmin,
  clearSession,
  getApiUrl,
  notifyUserUpdated,
  saveSession,
  type CurrentUser,
} from "@/lib/auth-api";

export default function GoogleCallback() {
  const router = useRouter();
  const params = useSearchParams();
  const [error, setError] = useState("");

  useEffect(() => {
    const accessToken = params.get("accessToken") || "";
    const refreshToken = params.get("refreshToken") || "";
    const next = params.get("next") || "/dashboard";
    const err = params.get("error") || "";

    if (err) {
      setError(err);
      return;
    }
    if (!accessToken || !refreshToken) {
      setError("Google sign-in did not return a session. Try again.");
      return;
    }

    saveSession(accessToken, refreshToken);

    (async () => {
      try {
        const response = await fetch(`${getApiUrl()}/api/auth/me`, {
          headers: { Authorization: `Bearer ${accessToken}` },
        });
        const payload = (await response.json()) as {
          success?: boolean;
          data?: { user?: CurrentUser };
        };
        const user = payload.data?.user;
        if (!assertAdmin(user)) {
          clearSession();
          setError("Staff access only. This Google account is not an admin.");
          return;
        }
        if (user) notifyUserUpdated(user);
        router.replace(next.startsWith("/") ? next : "/dashboard");
      } catch {
        clearSession();
        setError("Could not verify your staff session. Try again.");
      }
    })();
  }, [params, router]);

  if (error) {
    return (
      <div className="mx-auto w-full max-w-[400px]">
        <h1 className="font-dm text-[28px] font-bold tracking-tight text-foreground">
          Google sign-in failed
        </h1>
        <p className="mt-2 text-[14px] text-red-600">{error}</p>
        <button
          type="button"
          onClick={() => router.push("/login")}
          className="mt-6 w-full rounded-xl bg-brand px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-soft"
        >
          Back to login
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <h1 className="font-dm text-[28px] font-bold tracking-tight text-foreground">
        Signing you in
      </h1>
      <p className="mt-2 text-[14px] text-muted">Finishing Google sign-in...</p>
    </div>
  );
}
