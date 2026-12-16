"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import { AuthApiError, verifyTwoFaCode } from "@/lib/auth-api";
import type { AdminUser } from "./users-data";

type AdjustmentType = "credit" | "debit";
type WalletKey = "USD" | "NGN";

function parseMoney(value: string): number {
  const cleaned = value.replace(/[^0-9.-]/g, "");
  const n = Number.parseFloat(cleaned);
  return Number.isFinite(n) ? n : 0;
}

function formatMoney(amount: number, currency: WalletKey): string {
  const abs = Math.abs(amount);
  const formatted = abs.toLocaleString("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });
  const prefix = currency === "USD" ? "$" : "₦";
  return `${prefix}${formatted}`;
}

function WalletAddIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9.75 6.75H5.25"
        stroke="#2A446B"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M16.5 8.227v1.548c0 .412-.331.75-.75.765h-1.47c-.81 0-1.553-.593-1.62-1.403-.045-.472.135-.914.45-1.222.278-.285.66-.45 1.08-.45H15.75c.42.015.75.353.75.765Z"
        stroke="#2A446B"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M13.11 7.912c-.315.308-.495.75-.45 1.223.067.81.81 1.402 1.62 1.402H15.75v1.088c0 2.25-1.5 3.75-3.75 3.75H5.25C3 15.375 1.5 13.875 1.5 11.625V6.375C1.5 4.334 2.73 2.91 4.643 2.67c.195-.03.397-.045.607-.045h6.75c.195 0 .383.008.563.038C14.5 2.887 15.75 4.32 15.75 6.375v1.088h-1.56c-.42 0-.802.165-1.08.45Z"
        stroke="#2A446B"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M14.25 3.75v3M12.75 5.25h3"
        stroke="#2A446B"
        strokeWidth="1.125"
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

export default function ManualCreditDebitModal({
  user,
  onClose,
  onConfirm,
}: {
  user: AdminUser;
  onClose: () => void;
  onConfirm?: (payload: {
    currency: "USD" | "NGN";
    direction: "credit" | "debit";
    amount: number;
    reason: string;
  }) => Promise<void> | void;
}) {
  const showNgn = user.countryCode === "NG" || user.segment === "both" || user.walletNgn !== "₦0.00";
  const [mounted, setMounted] = useState(false);
  const [type, setType] = useState<AdjustmentType>("credit");
  const [wallet, setWallet] = useState<WalletKey>("USD");
  const [amountText, setAmountText] = useState("250.00");
  const [reason, setReason] = useState(
    "Deposit credited short by gateway (DEP-7H2M90XA)",
  );
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const [step, setStep] = useState<"form" | "otp">("form");
  const [otp, setOtp] = useState("");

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

  const availableBefore = useMemo(() => {
    return wallet === "USD" ? parseMoney(user.walletUsd) : parseMoney(user.walletNgn);
  }, [user.walletNgn, user.walletUsd, wallet]);

  const amount = useMemo(() => {
    const n = Number.parseFloat(amountText.replace(/,/g, ""));
    return Number.isFinite(n) && n > 0 ? n : 0;
  }, [amountText]);

  const signedAdjustment = type === "credit" ? amount : -amount;
  const availableAfter = availableBefore + signedAdjustment;
  const currencySymbol = wallet === "USD" ? "$" : "₦";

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
        aria-label="Manual credit or debit"
        className="w-full max-w-[440px] rounded-xl bg-white p-4 shadow-[0px_16px_24px_-4px_rgba(16,25,40,0.08),0px_6px_8px_-4px_rgba(16,25,40,0.04)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#EAECF0] p-2">
              <WalletAddIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px] font-medium leading-6 tracking-[-0.32px] text-black">
                Manual credit or debit
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 tracking-[-0.26px] text-[#6C6C6C]">
                Use only to correct balances. Every adjustment writes a ledger entry.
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

          <div className="flex gap-1 rounded-full bg-[#F9F9F9] p-1">
            {(["credit", "debit"] as const).map((option) => {
              const selected = type === option;
              return (
                <button
                  key={option}
                  type="button"
                  onClick={() => setType(option)}
                  className={`flex-1 rounded-full px-4 py-1.5 text-[13px] tracking-[-0.26px] ${
                    selected
                      ? "bg-white font-medium text-black shadow-[0px_1.5px_4px_-1px_rgba(16,25,40,0.07)]"
                      : "font-normal text-[#6C6C6C]"
                  }`}
                >
                  {option === "credit" ? "Credit" : "Debit"}
                </button>
              );
            })}
          </div>

          <div className="flex gap-2.5">
            <label className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[13px] leading-5 tracking-[-0.26px] text-[#242424]">Wallet</span>
              <span className="relative">
                <select
                  value={wallet}
                  onChange={(e) => setWallet(e.target.value as WalletKey)}
                  className="h-9 w-full appearance-none rounded-lg border border-[#E7E7E7] bg-white px-3 pr-9 text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
                >
                  <option value="USD">USD wallet</option>
                  {showNgn ? <option value="NGN">NGN wallet</option> : null}
                </select>
                <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                  <ChevronDownIcon />
                </span>
              </span>
            </label>

            <label className="flex min-w-0 flex-1 flex-col gap-1.5">
              <span className="text-[13px] leading-5 tracking-[-0.26px] text-[#242424]">Amount</span>
              <span className="flex h-9 items-center gap-2 rounded-lg border border-[#2A446B] bg-white px-3">
                <span className="text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                  {currencySymbol}
                </span>
                <input
                  type="text"
                  inputMode="decimal"
                  value={amountText}
                  onChange={(e) => setAmountText(e.target.value)}
                  className="min-w-0 flex-1 bg-transparent text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none"
                />
              </span>
            </label>
          </div>

          <label className="flex w-full flex-col gap-1.5">
            <span className="inline-flex gap-1 text-[13px] leading-5 tracking-[-0.26px] text-[#242424]">
              Reason
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <textarea
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              rows={3}
              className="h-[72px] w-full resize-none rounded-lg border border-[#E7E7E7] bg-white px-3 py-2.5 text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <div className="flex flex-col gap-2 rounded-[10px] bg-[#F9F9F9] p-3 text-[13px] leading-5 tracking-[-0.26px]">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#6C6C6C]">Available before</span>
              <span className="font-medium text-[#242424]">
                {formatMoney(availableBefore, wallet)}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#6C6C6C]">Adjustment</span>
              <span
                className={`font-medium ${
                  signedAdjustment < 0 ? "text-[#D42620]" : "text-[#0E8938]"
                }`}
              >
                {signedAdjustment === 0
                  ? formatMoney(0, wallet)
                  : `${signedAdjustment > 0 ? "+" : "-"}${formatMoney(Math.abs(signedAdjustment), wallet)}`}
              </span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-[#6C6C6C]">Available after</span>
              <span className="font-medium text-[#242424]">
                {formatMoney(availableAfter, wallet)}
              </span>
            </div>
          </div>

          {step === "form" ? (
            <>
              <div className="flex items-start gap-2 rounded-lg bg-[#EAECF0] px-3 py-2.5">
                <span className="mt-0.5 shrink-0">
                  <InfoCircleIcon />
                </span>
                <p className="text-[11px] leading-[18px] tracking-[-0.22px] text-[#1E304C]">
                  Requires your Google Authenticator code on the next step. The user is notified, and
                  the entry appears in their transactions as &ldquo;Adjustment&rdquo;.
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
                  disabled={amount <= 0}
                  onClick={() => {
                    setError("");
                    setStep("otp");
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg bg-[#2A446B] px-4 py-2 text-[14px] font-medium leading-5 tracking-[-0.28px] text-white hover:bg-[#1E304C] disabled:opacity-60"
                >
                  Continue
                </button>
              </div>
            </>
          ) : (
            <>
              <label className="flex w-full flex-col gap-1.5">
                <span className="text-[13px] text-[#242424]">Authenticator code</span>
                <input
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/[^\dA-Za-z-]/g, "").slice(0, 12))}
                  placeholder="6-digit code or backup code"
                  className="w-full rounded-lg border border-[#E7E7E7] px-3 py-2.5 font-mono text-[14px] outline-none focus:border-[#2A446B]"
                />
              </label>
              <div className="flex gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setStep("form");
                    setOtp("");
                    setError("");
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-4 py-2 text-[14px] text-black"
                >
                  Back
                </button>
                <button
                  type="button"
                  disabled={pending || !otp.trim()}
                  onClick={async () => {
                    if (!onConfirm) {
                      onClose();
                      return;
                    }
                    setPending(true);
                    setError("");
                    try {
                      await verifyTwoFaCode(otp.trim());
                      await onConfirm({
                        currency: wallet,
                        direction: type,
                        amount,
                        reason: reason.trim() || "Admin wallet adjustment",
                      });
                      onClose();
                    } catch (err) {
                      setError(
                        err instanceof AuthApiError || err instanceof Error
                          ? err.message
                          : "Could not adjust wallet",
                      );
                    } finally {
                      setPending(false);
                    }
                  }}
                  className="flex flex-1 items-center justify-center rounded-lg bg-[#2A446B] px-4 py-2 text-[14px] font-medium text-white disabled:opacity-60"
                >
                  {pending ? "Verifying…" : "Confirm adjustment"}
                </button>
              </div>
            </>
          )}
          {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
