"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

const FREEZE_REASONS = [
  "Suspicious activity under investigation",
  "Chargeback or payment dispute",
  "User request",
  "Compliance hold",
  "Other",
] as const;

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4.5 7.5V6a4.5 4.5 0 0 1 9 0v1.5"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 15.75H5.25c-2.25 0-3-.75-3-3v-2.25c0-2.25.75-3 3-3h7.5c2.25 0 3 .75 3 3v2.25c0 2.25-.75 3-3 3Z"
        stroke="#D42620"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12h.008M9 12h.008M6 12h.008"
        stroke="#D42620"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 8h8"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 12V4"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ChevronDownIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="m4 6 4 4 4-4"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoCircleIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M8 14.667A6.667 6.667 0 1 0 8 1.333a6.667 6.667 0 0 0 0 13.334Z"
        stroke="#1E304C"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M8 5.333v.007M8 8v3.333"
        stroke="#1E304C"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg width="10" height="10" viewBox="0 0 10 10" fill="none" aria-hidden>
      <path
        d="M2 5.2 4 7.2 8 2.8"
        stroke="white"
        strokeWidth="1.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function FreezeAccountModal({
  userName,
  onClose,
  onConfirm,
}: {
  userName: string;
  onClose: () => void;
  onConfirm?: (payload: { reason: string; details: string }) => Promise<void> | void;
}) {
  const [reason, setReason] = useState<(typeof FREEZE_REASONS)[number]>(
    "Suspicious activity under investigation",
  );
  const [details, setDetails] = useState(
    "Multiple failed sign-ins from new devices in Abuja and London within 2 hours. Freezing while we contact the user.",
  );
  const [emailUser, setEmailUser] = useState(true);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener("keydown", onKey, true);
    return () => window.removeEventListener("keydown", onKey, true);
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center bg-black/50 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={`Freeze ${userName}'s account`}
        className="w-full max-w-[420px] rounded-xl bg-white p-4 shadow-[0px_16px_24px_-4px_rgba(16,25,40,0.08),0px_6px_8px_-4px_rgba(16,25,40,0.04)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#FBE9E9] p-2">
              <LockIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px] font-medium leading-6 tracking-[-0.32px] text-black">
                Freeze {userName}&apos;s account?
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 tracking-[-0.26px] text-[#6C6C6C]">
                Frozen accounts can&apos;t sign in, transact or withdraw. Balances and investments are
                untouched.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="rounded-full bg-[#F9F9F9] p-1.5"
            >
              <span className="inline-flex size-4 -rotate-45 items-center justify-center">
                <AddIcon />
              </span>
            </button>
          </div>

          <label className="flex w-full flex-col gap-1.5">
            <span className="inline-flex gap-1 text-[13px] font-normal leading-5 tracking-[-0.26px] text-[#242424]">
              Reason
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <span className="relative">
              <select
                value={reason}
                onChange={(e) =>
                  setReason(e.target.value as (typeof FREEZE_REASONS)[number])
                }
                className="h-9 w-full appearance-none rounded-lg border border-[#E7E7E7] bg-white px-3 pr-9 text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
              >
                {FREEZE_REASONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <ChevronDownIcon />
              </span>
            </span>
          </label>

          <label className="flex w-full flex-col gap-1.5">
            <span className="inline-flex gap-1 text-[13px] font-normal leading-5 tracking-[-0.26px] text-[#242424]">
              Details for the audit log
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <textarea
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              rows={3}
              className="h-[72px] w-full resize-none rounded-lg border border-[#2A446B] bg-white px-3 py-2.5 text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <button
            type="button"
            onClick={() => setEmailUser((v) => !v)}
            className="flex w-full items-center gap-2 text-left"
          >
            <span
              className={`inline-flex size-4 shrink-0 items-center justify-center rounded-[4px] ${
                emailUser ? "bg-[#2A446B]" : "border border-[#E7E7E7] bg-white"
              }`}
            >
              {emailUser ? <CheckIcon /> : null}
            </span>
            <span className="text-[13px] leading-5 tracking-[-0.26px] text-[#242424]">
              Email the user that their account is frozen and how to contact support
            </span>
          </button>

          <div className="flex items-start gap-2 rounded-lg bg-[#EAECF0] px-3 py-2.5">
            <span className="mt-0.5 shrink-0">
              <InfoCircleIcon />
            </span>
            <p className="text-[11px] leading-[18px] tracking-[-0.22px] text-[#1E304C]">
              This action is recorded in the activity log with your name, IP and the reason above.
            </p>
          </div>

          <div className="flex gap-2.5">
            <button
              type="button"
              onClick={onClose}
              className="flex flex-1 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-4 py-2 text-[14px] font-normal leading-5 tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={pending}
              onClick={async () => {
                if (!onConfirm) {
                  onClose();
                  return;
                }
                setPending(true);
                setError("");
                try {
                  await onConfirm({
                    reason: `${reason}${details.trim() ? ` — ${details.trim()}` : ""}`,
                    details,
                  });
                  onClose();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not freeze account");
                } finally {
                  setPending(false);
                }
              }}
              className="flex flex-1 items-center justify-center rounded-lg bg-[#D42620] px-4 py-2 text-[14px] font-medium leading-5 tracking-[-0.28px] text-white hover:bg-[#b91f1a] disabled:opacity-60"
            >
              {pending ? "Freezing…" : "Freeze account"}
            </button>
          </div>
          {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
