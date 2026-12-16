"use client";

import Link from "next/link";
import { FormEvent, Suspense, useEffect, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { EyeIcon, EyeOffIcon, GoogleIcon } from "@/components/icons";
import {
  AuthApiError,
  assertAdmin,
  authRequest,
  clearPre2fa,
  clearSession,
  getApiUrl,
  googleAuthStartUrl,
  notifyUserUpdated,
  savePre2fa,
  saveSession,
  type CurrentUser,
} from "@/lib/auth-api";

function LoginFormInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  const nextPath = searchParams.get("next") || "/dashboard";
  const infoMessage = searchParams.get("message") || "";

  useEffect(() => {
    const googleError = searchParams.get("error");
    if (googleError) setError(googleError);

    if (searchParams.get("google2fa") === "1") {
      const token = searchParams.get("pre2faToken");
      const email = searchParams.get("email") || "";
      if (token) {
        savePre2fa(token, email);
        router.replace(`/login/2fa?next=${encodeURIComponent(nextPath)}`);
      }
    }
  }, [searchParams, router, nextPath]);

  function startGoogle() {
    window.location.href = googleAuthStartUrl(nextPath.startsWith("/") ? nextPath : "/dashboard");
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const email = String(form.get("email") || "");
    const password = String(form.get("password") || "");
    setError("");
    setPending(true);

    try {
      const result = await authRequest<{
        accessToken?: string;
        refreshToken?: string;
        requires2fa?: boolean;
        pre2faToken?: string;
        email?: string;
        user?: CurrentUser;
      }>("/api/auth/login", { email, password, audience: "admin" });

      if (result.data?.requires2fa && result.data.pre2faToken) {
        savePre2fa(result.data.pre2faToken, result.data.email || email);
        router.push(`/login/2fa?next=${encodeURIComponent(nextPath)}`);
        return;
      }

      if (result.data?.user && !assertAdmin(result.data.user)) {
        clearSession();
        setError("Staff access only. This account is not an admin.");
        return;
      }

      if (result.data?.accessToken && result.data.refreshToken) {
        saveSession(result.data.accessToken, result.data.refreshToken);
        if (result.data.user) notifyUserUpdated(result.data.user);
      }
      clearPre2fa();
      router.push(nextPath.startsWith("/") ? nextPath : "/dashboard");
    } catch (err) {
      const msg =
        err instanceof AuthApiError
          ? err.message
          : err instanceof Error
            ? err.message
            : "Could not sign in";
      setError(`${msg} (API ${getApiUrl()})`);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <h1 className="font-dm text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Welcome back
      </h1>
      <p className="mt-2 text-[14px] text-muted">Sign in with your Glowbe Nexus staff account</p>
      {infoMessage ? (
        <p className="mt-3 rounded-xl bg-[#EFF8FF] px-3 py-2 text-[13px] text-[#175CD3]">{infoMessage}</p>
      ) : null}

      <button
        type="button"
        onClick={startGoogle}
        className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#F3F4F6] px-4 py-3 text-sm font-medium text-foreground transition-colors hover:bg-[#EBECEF]"
      >
        <GoogleIcon />
        Sign in with Google
      </button>

      <div className="my-6 flex items-center gap-3">
        <div className="h-px flex-1 bg-line" />
        <span className="text-[12px] font-medium uppercase tracking-wide text-muted">OR</span>
        <div className="h-px flex-1 bg-line" />
      </div>

      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Work email</span>
          <input
            required
            name="email"
            type="email"
            autoComplete="username"
            placeholder="name@glowbenexus.com"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-brand"
          />
        </label>

        <label className="block">
          <div className="mb-1.5 flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-foreground">Password</span>
            <Link href="/forgot-password" className="text-[13px] font-medium text-[#3B5BDB]">
              Forgot password?
            </Link>
          </div>
          <div className="relative">
            <input
              required
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="Enter your password"
              className="w-full rounded-xl border border-line bg-white px-4 py-3 pr-11 text-sm text-foreground outline-none transition focus:border-brand"
            />
            <button
              type="button"
              className="absolute inset-y-0 right-3 flex items-center text-muted"
              onClick={() => setShowPassword((v) => !v)}
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </label>

        {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 w-full rounded-xl bg-brand px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-soft disabled:opacity-70"
        >
          {pending ? "Signing in..." : "Sign in"}
        </button>
      </form>

      <p className="mt-8 text-[12px] leading-relaxed text-muted">
        Access is for authorized staff only. Your account must have role=admin in the database.
      </p>
    </div>
  );
}

export default function LoginForm() {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
      <LoginFormInner />
    </Suspense>
  );
}
