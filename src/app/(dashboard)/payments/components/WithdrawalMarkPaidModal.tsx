"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { AuthApiError, verifyTwoFaCode } from "@/lib/auth-api";
import type { Withdrawal } from "./payments-data";

function MoneySendIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <circle cx="10" cy="12" r="6.25" stroke="#2A446B" strokeWidth="1.4" />
      <path
        d="M10 8.75v6.5M11.75 10.1H8.9a1.35 1.35 0 0 0 0 2.7h1.55a1.35 1.35 0 0 1 0 2.7H8.25"
        stroke="#2A446B"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14 5.25 17.5 4.25l-.9 3.5"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M17.5 4.25 13.75 8"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AddIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path
        d="M4 8h8M8 12V4"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
      />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="#2A446B" strokeWidth="1.2" />
      <path
        d="M9 8.2V12M9 5.8v.2"
        stroke="#2A446B"
        strokeWidth="1.2"
        strokeLinecap="round"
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

const PAID_ON_OPTIONS = ["01 Dec 2026", "30 Nov 2026", "29 Nov 2026", "Today"] as const;

export default function WithdrawalMarkPaidModal({
  item,
  onClose,
  onConfirm,
}: {
  item: Withdrawal;
  onClose: () => void;
  onConfirm: (reference: string, paidOn: string) => void | Promise<void>;
}) {
  const [mounted, setMounted] = useState(false);
  const [reference, setReference] = useState("PP-7TX29018KQ");
  const [paidOn, setPaidOn] = useState<(typeof PAID_ON_OPTIONS)[number]>("01 Dec 2026");
  const [otp, setOtp] = useState("");
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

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

  const canSubmit = reference.trim().length > 0 && otp.trim().length >= 6 && !pending;

  async function submit() {
    if (!canSubmit) return;
    setPending(true);
    setError("");
    try {
      await verifyTwoFaCode(otp.trim());
      await onConfirm(reference.trim(), paidOn);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "That code is incorrect. Try again.");
    } finally {
      setPending(false);
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 z-[140] flex items-center justify-center bg-[#121D2D]/55 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="withdrawal-mark-paid-title"
        className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#EAECF0]">
              <MoneySendIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="withdrawal-mark-paid-title"
                className="font-dm text-[18px] font-semibold leading-7 tracking-[-0.36px] text-black"
              >
                Mark {item.reference} as paid
              </h2>
              <p className="mt-1 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                Use this when you paid outside the transfer API.
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="rounded-full bg-[#F9F9F9] p-2"
            >
              <span className="inline-flex size-4 -rotate-45 items-center justify-center">
                <AddIcon />
              </span>
            </button>
          </div>

          <div className="rounded-[10px] border border-[#E7E7E7] bg-[#F9F9F9] px-4 py-3.5">
            <div className="flex items-center justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Amount</span>
              <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {item.amount}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                Destination
              </span>
              <span className="text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {item.destination}
              </span>
            </div>
          </div>

          <label className="flex w-full flex-col gap-2">
            <span className="inline-flex gap-1 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Payment reference
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <input
              value={reference}
              onChange={(e) => setReference(e.target.value)}
              className="min-h-11 w-full rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 py-2.5 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
            <span className="font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
              From the PayPal or bank transfer receipt.
            </span>
          </label>

          <label className="flex w-full flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Paid on</span>
            <span className="relative">
              <select
                value={paidOn}
                onChange={(e) =>
                  setPaidOn(e.target.value as (typeof PAID_ON_OPTIONS)[number])
                }
                className="min-h-11 w-full appearance-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 py-2.5 pr-10 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
              >
                {PAID_ON_OPTIONS.map((option) => (
                  <option key={option} value={option}>
                    {option}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3.5 flex items-center">
                <ChevronDownIcon />
              </span>
            </span>
          </label>

          <label className="flex w-full flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Authenticator code
            </span>
            <input
              inputMode="numeric"
              autoComplete="one-time-code"
              value={otp}
              onChange={(e) => setOtp(e.target.value.replace(/[^\dA-Za-z-]/g, "").slice(0, 12))}
              placeholder="6-digit code or backup code"
              className="min-h-11 w-full rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 py-2.5 font-mono text-[14px] outline-none focus:border-[#2A446B]"
            />
          </label>

          <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F5F7FA] px-3.5 py-3">
            <InfoIcon />
            <p className="min-w-0 flex-1 font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
              Confirm with Google Authenticator. The user is notified that their withdrawal has been
              paid. This can&apos;t be undone.
            </p>
          </div>

          {error ? <p className="font-dm text-[13px] text-[#D92D20]">{error}</p> : null}

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              disabled={pending}
              className="flex h-12 flex-1 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white font-dm text-[16px] font-medium tracking-[-0.32px] text-black hover:bg-[#F9F9F9]"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={!canSubmit}
              onClick={() => void submit()}
              className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#2A446B] font-dm text-[16px] font-medium tracking-[-0.32px] text-white hover:bg-[#243c5e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              {pending ? "Verifying…" : "Mark as paid"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
