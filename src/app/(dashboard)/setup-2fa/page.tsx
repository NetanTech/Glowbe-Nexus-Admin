"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  AuthApiError,
  confirmTwoFaSetup,
  fetchTwoFaStatus,
  startTwoFaSetup,
  type TwoFaSetup,
} from "@/lib/auth-api";

export default function Setup2faPage() {
  const router = useRouter();
  const [setup, setSetup] = useState<TwoFaSetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [backupCodes, setBackupCodes] = useState<string[] | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const status = await fetchTwoFaStatus();
        if (cancelled) return;
        if (status.enabled) {
          router.replace("/dashboard");
          return;
        }
        const data = await startTwoFaSetup();
        if (cancelled) return;
        if (!data?.qrDataUrl || !data?.manualKey) {
          setError("Setup response was incomplete. Refresh and try again.");
          return;
        }
        setSetup(data);
      } catch (err) {
        if (!cancelled) {
          setError(err instanceof Error ? err.message : "Could not start authenticator setup");
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [router]);

  async function onConfirm(e: FormEvent) {
    e.preventDefault();
    const digits = code.replace(/\D/g, "").slice(0, 6);
    if (digits.length < 6 || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await confirmTwoFaSetup(digits);
      setBackupCodes(result.data?.backupCodes ?? []);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not verify that code");
    } finally {
      setPending(false);
    }
  }

  if (backupCodes) {
    return (
      <div className="mx-auto max-w-lg">
        <h1 className="font-dm text-[24px] font-semibold text-[#101828]">Save your backup codes</h1>
        <p className="mt-2 text-[14px] text-[#667085]">
          Store these somewhere safe. Each code works once if you lose your authenticator.
        </p>
        <ul className="mt-6 grid grid-cols-2 gap-2 rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] p-5 font-mono text-[13px] text-[#101828]">
          {backupCodes.map((c) => (
            <li key={c}>{c}</li>
          ))}
        </ul>
        <button
          type="button"
          onClick={() => router.replace("/dashboard")}
          className="mt-6 w-full rounded-xl bg-[#101828] px-4 py-3 text-[14px] font-semibold text-white"
        >
          I saved them. Go to dashboard
        </button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-lg">
      <h1 className="font-dm text-[24px] font-semibold text-[#101828]">Set up Google Authenticator</h1>
      <p className="mt-2 text-[14px] text-[#667085]">
        Admin accounts require two-factor authentication. Scan the QR code, then enter the 6-digit code.
      </p>

      {loading ? (
        <div className="mt-8 h-40 animate-pulse rounded-2xl bg-[#F2F4F7]" />
      ) : setup ? (
        <form onSubmit={onConfirm} className="mt-8 space-y-5">
          <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#EAECF0] bg-[#F9FAFB] p-6">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qrDataUrl} alt="Authenticator QR code" className="h-[180px] w-[180px] rounded-lg bg-white" />
            <p className="text-center text-[12px] text-[#667085]">Can&apos;t scan? Enter this key manually:</p>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(setup.manualKey);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }}
              className="rounded-lg border border-[#EAECF0] bg-white px-3 py-2 font-mono text-[12px] font-medium"
            >
              {copied ? "Copied" : setup.manualKey}
            </button>
          </div>

          <label className="block">
            <span className="mb-1.5 block text-[13px] font-medium text-[#101828]">6-digit code</span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              maxLength={6}
              value={code}
              onChange={(e) => setCode(e.target.value.replace(/\D/g, "").slice(0, 6))}
              className="w-full rounded-xl border border-[#EAECF0] bg-white px-4 py-3 font-mono text-[16px] tracking-widest outline-none focus:border-[#3B5BDB]"
              placeholder="000000"
            />
          </label>

          {error ? <p className="text-[13px] text-[#D92D20]">{error}</p> : null}

          <button
            type="submit"
            disabled={code.length < 6 || pending}
            className="w-full rounded-xl bg-[#101828] px-4 py-3 text-[14px] font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Verifying…" : "Turn on 2FA"}
          </button>
        </form>
      ) : (
        <p className="mt-8 rounded-xl bg-[#FEF3F2] px-4 py-3 text-[13px] text-[#B42318]">
          {error || "Could not start authenticator setup."}
        </p>
      )}
    </div>
  );
}
