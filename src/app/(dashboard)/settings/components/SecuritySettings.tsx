"use client";

import { FormEvent, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import {
  AuthApiError,
  confirmTwoFaSetup,
  disableTwoFa,
  fetchSessions,
  fetchTwoFaStatus,
  regenerateBackupCodes,
  revokeOtherSessions,
  revokeSession,
  startTwoFaSetup,
  type AuthSession,
  type TwoFaSetup,
} from "@/lib/auth-api";

function formatEnabledAt(value: string | null) {
  if (!value) return null;
  try {
    return new Intl.DateTimeFormat("en-GB", {
      day: "numeric",
      month: "short",
      year: "numeric",
    }).format(new Date(value));
  } catch {
    return null;
  }
}

function ModalShell({
  title,
  subtitle,
  onClose,
  children,
}: {
  title: string;
  subtitle: string;
  onClose: () => void;
  children: React.ReactNode;
}) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[80] flex items-center justify-center p-4">
      <button type="button" className="absolute inset-0 bg-black/40" aria-label="Close" onClick={onClose} />
      <div className="relative w-full max-w-[440px] rounded-2xl bg-white p-6 shadow-xl">
        <h2 className="font-dm text-[18px] font-semibold text-[#101828]">{title}</h2>
        <p className="mt-1 text-[13px] text-[#667085]">{subtitle}</p>
        <div className="mt-5">{children}</div>
      </div>
    </div>,
    document.body,
  );
}

function CodeInput({
  value,
  onChange,
  invalid,
}: {
  value: string;
  onChange: (v: string) => void;
  invalid?: boolean;
}) {
  return (
    <input
      inputMode="numeric"
      autoComplete="one-time-code"
      maxLength={12}
      value={value}
      onChange={(e) => onChange(e.target.value.replace(/[^\dA-Za-z-]/g, "").slice(0, 12))}
      placeholder="6-digit code or backup code"
      className={`w-full rounded-xl border px-4 py-3 font-mono text-[15px] tracking-wider outline-none focus:border-[#3B5BDB] ${
        invalid ? "border-[#F04438] bg-[#FEF3F2]" : "border-[#EAECF0] bg-[#F9FAFB]"
      }`}
    />
  );
}

function SetupModal({
  onClose,
  onEnabled,
}: {
  onClose: () => void;
  onEnabled: (codes: string[]) => void;
}) {
  const [setup, setSetup] = useState<TwoFaSetup | null>(null);
  const [loading, setLoading] = useState(true);
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError("");
    startTwoFaSetup()
      .then((data) => {
        if (cancelled) return;
        if (!data?.qrDataUrl || !data?.manualKey) {
          setError("Setup response was incomplete. Close and try again.");
          return;
        }
        setSetup(data);
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : "Could not start setup");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  async function onConfirm(e: FormEvent) {
    e.preventDefault();
    if (code.replace(/\D/g, "").length < 6 || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await confirmTwoFaSetup(code.replace(/\D/g, "").slice(0, 6));
      onEnabled(result.data?.backupCodes ?? []);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not verify that code");
    } finally {
      setPending(false);
    }
  }

  return (
    <ModalShell
      title="Set up Google Authenticator"
      subtitle="Scan the QR code, then enter the 6-digit code from the app."
      onClose={onClose}
    >
      {loading ? (
        <p className="text-[13px] text-[#667085]">Preparing your secure key…</p>
      ) : setup ? (
        <form onSubmit={onConfirm} className="space-y-4">
          <div className="flex flex-col items-center gap-3 rounded-xl bg-[#F9FAFB] p-4">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={setup.qrDataUrl} alt="Authenticator QR code" className="h-[160px] w-[160px] rounded-lg bg-white" />
            <p className="text-center text-[11px] text-[#667085]">Can&apos;t scan? Enter this key manually:</p>
            <button
              type="button"
              onClick={() => {
                void navigator.clipboard?.writeText(setup.manualKey);
                setCopied(true);
                window.setTimeout(() => setCopied(false), 1600);
              }}
              className="rounded-lg border border-[#EAECF0] bg-white px-3 py-2 font-mono text-[12px] font-medium text-[#101828]"
            >
              {copied ? "Copied" : setup.manualKey}
            </button>
          </div>
          <CodeInput value={code} onChange={setCode} invalid={!!error} />
          {error ? <p className="text-[12px] text-[#D92D20]">{error}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EAECF0] px-4 py-2.5 text-[13px] font-semibold text-[#344054]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={code.replace(/\D/g, "").length < 6 || pending}
              className="rounded-xl bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white disabled:opacity-50"
            >
              {pending ? "Verifying…" : "Turn on 2FA"}
            </button>
          </div>
        </form>
      ) : (
        <>
          <p className="rounded-xl bg-[#FEF3F2] px-4 py-3 text-[13px] text-[#B42318]">
            {error || "Could not start authenticator setup."}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="mt-4 w-full rounded-xl border border-[#EAECF0] px-4 py-2.5 text-[13px] font-semibold"
          >
            Close
          </button>
        </>
      )}
    </ModalShell>
  );
}

function DisableModal({ onClose, onDisabled }: { onClose: () => void; onDisabled: () => void }) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      await disableTwoFa(code.trim());
      onDisabled();
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not turn off 2FA");
    } finally {
      setPending(false);
    }
  }

  return (
    <ModalShell
      title="Turn off two-factor authentication"
      subtitle="Enter a code from Google Authenticator or a backup code."
      onClose={onClose}
    >
      <form onSubmit={onSubmit} className="space-y-4">
        <CodeInput value={code} onChange={setCode} invalid={!!error} />
        {error ? <p className="text-[12px] text-[#D92D20]">{error}</p> : null}
        <div className="grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#EAECF0] px-4 py-2.5 text-[13px] font-semibold"
          >
            Keep 2FA on
          </button>
          <button
            type="submit"
            disabled={!code.trim() || pending}
            className="rounded-xl bg-[#D92D20] px-4 py-2.5 text-[13px] font-semibold text-white disabled:opacity-50"
          >
            {pending ? "Turning off…" : "Turn off"}
          </button>
        </div>
      </form>
    </ModalShell>
  );
}

function BackupModal({
  freshCodes,
  onClose,
  onRegenerated,
}: {
  freshCodes: string[] | null;
  onClose: () => void;
  onRegenerated: (codes: string[]) => void;
}) {
  const [code, setCode] = useState("");
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const showing = freshCodes && freshCodes.length > 0;

  async function onSubmit(e: FormEvent) {
    e.preventDefault();
    if (!code.trim() || pending) return;
    setPending(true);
    setError("");
    try {
      const result = await regenerateBackupCodes(code.trim());
      onRegenerated(result.data?.backupCodes ?? []);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "Could not regenerate codes");
    } finally {
      setPending(false);
    }
  }

  return (
    <ModalShell
      title={showing ? "Save your backup codes" : "Regenerate backup codes"}
      subtitle={
        showing
          ? "Store these somewhere safe. Each code works once."
          : "Enter your authenticator code. This replaces all previous backup codes."
      }
      onClose={onClose}
    >
      {showing ? (
        <div className="space-y-4">
          <ul className="grid grid-cols-2 gap-2 rounded-xl bg-[#F9FAFB] p-4 font-mono text-[12px] text-[#101828]">
            {freshCodes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white"
          >
            I saved them
          </button>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="space-y-4">
          <CodeInput value={code} onChange={setCode} invalid={!!error} />
          {error ? <p className="text-[12px] text-[#D92D20]">{error}</p> : null}
          <div className="grid grid-cols-2 gap-3">
            <button
              type="button"
              onClick={onClose}
              className="rounded-xl border border-[#EAECF0] px-4 py-2.5 text-[13px] font-semibold"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={!code.trim() || pending}
              className="rounded-xl bg-[#101828] px-4 py-2.5 text-[13px] font-semibold text-white disabled:opacity-50"
            >
              {pending ? "Generating…" : "Regenerate"}
            </button>
          </div>
        </form>
      )}
    </ModalShell>
  );
}

export default function SecuritySettings() {
  const [enabled, setEnabled] = useState(false);
  const [enabledAt, setEnabledAt] = useState<string | null>(null);
  const [backupRemaining, setBackupRemaining] = useState(0);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [setupOpen, setSetupOpen] = useState(false);
  const [disableOpen, setDisableOpen] = useState(false);
  const [codesOpen, setCodesOpen] = useState(false);
  const [freshCodes, setFreshCodes] = useState<string[] | null>(null);
  const [sessions, setSessions] = useState<AuthSession[]>([]);
  const [sessionsLoading, setSessionsLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetchTwoFaStatus()
      .then((status) => {
        if (cancelled) return;
        setEnabled(status.enabled);
        setEnabledAt(status.enabledAt);
        setBackupRemaining(status.backupCodesRemaining);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    fetchSessions()
      .then((rows) => {
        if (!cancelled) setSessions(rows);
      })
      .catch(() => undefined)
      .finally(() => {
        if (!cancelled) setSessionsLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  function flash(message: string) {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 3500);
  }

  const enabledLabel = formatEnabledAt(enabledAt);

  return (
    <>
    <section id="two-factor" className="mt-8 scroll-mt-24">
      <h2 className="font-dm text-[18px] font-semibold text-[#101828]">Two-factor authentication</h2>
      <p className="mt-1 max-w-xl text-[13px] text-[#667085]">
        Use Google Authenticator (or Authy). Admins need this for sign-in and for approving withdrawals or wallet
        adjustments. Turning it off sends you back to setup before the console unlocks.
      </p>

      {notice ? (
        <p className="mt-4 rounded-xl bg-[#ECFDF3] px-4 py-3 text-[13px] font-medium text-[#027A48]">{notice}</p>
      ) : null}

      <div className="mt-5 rounded-2xl border border-[#EAECF0] bg-white p-5">
        {loading ? (
          <div className="h-20 animate-pulse rounded-xl bg-[#F2F4F7]" />
        ) : enabled ? (
          <div className="space-y-4">
            <p className="rounded-xl bg-[#ECFDF3] px-4 py-3 text-[13px] font-medium text-[#027A48]">
              Two-factor authentication is on
              {enabledLabel ? ` · added ${enabledLabel}` : ""}
            </p>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-[14px] font-semibold text-[#101828]">Google Authenticator</p>
                <p className="mt-0.5 text-[12px] text-[#667085]">
                  {backupRemaining} of 10 backup codes remaining
                </p>
              </div>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setFreshCodes(null);
                    setCodesOpen(true);
                  }}
                  className="rounded-lg border border-[#EAECF0] px-3 py-2 text-[12px] font-semibold text-[#344054]"
                >
                  Backup codes
                </button>
                <button
                  type="button"
                  onClick={() => setDisableOpen(true)}
                  className="rounded-lg border border-[#FECDCA] px-3 py-2 text-[12px] font-semibold text-[#D92D20]"
                >
                  Turn off
                </button>
              </div>
            </div>
          </div>
        ) : (
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-[14px] font-semibold text-[#101828]">Authenticator app</p>
              <p className="mt-0.5 text-[12px] text-[#667085]">
                Off. Turn it on to protect admin sign-in (email and Google).
              </p>
            </div>
            <button
              type="button"
              onClick={() => setSetupOpen(true)}
              className="rounded-lg bg-[#101828] px-3.5 py-2 text-[12px] font-semibold text-white"
            >
              Set up with Google Authenticator
            </button>
          </div>
        )}
      </div>

      {setupOpen ? (
        <SetupModal
          onClose={() => setSetupOpen(false)}
          onEnabled={(codes) => {
            setSetupOpen(false);
            setEnabled(true);
            setEnabledAt(new Date().toISOString());
            setBackupRemaining(codes.length);
            setFreshCodes(codes);
            setCodesOpen(true);
            flash("Two-factor authentication is on.");
          }}
        />
      ) : null}

      {disableOpen ? (
        <DisableModal
          onClose={() => setDisableOpen(false)}
          onDisabled={() => {
            setDisableOpen(false);
            setEnabled(false);
            setEnabledAt(null);
            setBackupRemaining(0);
            flash("Two-factor authentication has been turned off.");
          }}
        />
      ) : null}

      {codesOpen ? (
        <BackupModal
          freshCodes={freshCodes}
          onClose={() => {
            setCodesOpen(false);
            setFreshCodes(null);
          }}
          onRegenerated={(codes) => {
            setFreshCodes(codes);
            setBackupRemaining(codes.length);
            flash("New backup codes generated.");
          }}
        />
      ) : null}
    </section>

    <section className="mt-8">
      <h2 className="font-dm text-[18px] font-semibold text-[#101828]">Active sessions</h2>
      <p className="mt-1 text-[13px] text-[#667085]">
        Sign out a device to block it on its next request. Sign in again if this browser is not listed yet.
      </p>
      <div className="mt-4 rounded-2xl border border-[#EAECF0] bg-white">
        {sessionsLoading ? (
          <div className="h-16 animate-pulse bg-[#F9FAFB]" />
        ) : sessions.length === 0 ? (
          <p className="px-4 py-4 text-[13px] text-[#667085]">No tracked sessions yet.</p>
        ) : (
          sessions.map((s) => (
            <div key={s.id} className="flex items-center justify-between gap-3 border-b border-[#F2F4F7] px-4 py-3 last:border-0">
              <div>
                <p className="text-[14px] font-medium text-[#101828]">
                  {s.device}
                  {s.current ? <span className="ml-2 text-[11px] font-semibold text-[#027A48]">This device</span> : null}
                </p>
                <p className="text-[12px] text-[#667085]">{s.ip} · {s.seen}</p>
              </div>
              {s.current ? null : (
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      await revokeSession(s.id);
                      setSessions((list) => list.filter((row) => row.id !== s.id));
                      flash("Signed out that device.");
                    } catch (err) {
                      flash(err instanceof Error ? err.message : "Could not sign out that session");
                    }
                  }}
                  className="text-[12px] font-semibold text-[#D92D20]"
                >
                  Sign out
                </button>
              )}
            </div>
          ))
        )}
      </div>
      {sessions.length > 1 ? (
        <button
          type="button"
          onClick={async () => {
            try {
              await revokeOtherSessions();
              setSessions((list) => list.filter((row) => row.current));
              flash("Signed out of other sessions.");
            } catch (err) {
              flash(err instanceof Error ? err.message : "Could not sign out other sessions");
            }
          }}
          className="mt-3 rounded-lg border border-[#EAECF0] px-3 py-2 text-[12px] font-semibold text-[#344054]"
        >
          Sign out of all other sessions
        </button>
      ) : null}
    </section>
    </>
  );
}
