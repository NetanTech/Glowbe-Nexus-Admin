"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AuthApiError, verifyTwoFaCode } from "@/lib/auth-api";
import type { Withdrawal } from "./payments-data";

function ShieldTickIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M11 18.5s5.5-2.75 5.5-7.333V5.042L11 3 5.5 5.042v6.125C5.5 15.75 11 18.5 11 18.5Z"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="m8.25 10.75 1.75 1.75 3.75-3.75"
        stroke="#2A446B"
        strokeWidth="1.4"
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
        d="M4 8h8M8 12V4"
        stroke="#242424"
        strokeWidth="1.125"
        strokeLinecap="round"
      />
    </svg>
  );
}

export default function WithdrawalApproveModal({
  item,
  onClose,
  onConfirm,
}: {
  item: Withdrawal;
  onClose: () => void;
  onConfirm: (code: string) => void | Promise<void>;
}) {
  const [mounted, setMounted] = useState(false);
  const [digits, setDigits] = useState<string[]>(["", "", "", "", "", ""]);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");
  const inputsRef = useRef<Array<HTMLInputElement | null>>([]);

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

  useEffect(() => {
    inputsRef.current[0]?.focus();
  }, [mounted]);

  if (!mounted) return null;

  const code = digits.join("");
  const canSubmit = code.length === 6 && !pending;

  async function submit() {
    if (!canSubmit) return;
    setPending(true);
    setError("");
    try {
      await verifyTwoFaCode(code);
      await onConfirm(code);
    } catch (err) {
      setError(err instanceof AuthApiError ? err.message : "That code is incorrect. Try again.");
      setDigits(["", "", "", "", "", ""]);
      inputsRef.current[0]?.focus();
    } finally {
      setPending(false);
    }
  }

  function updateDigit(index: number, value: string) {
    const cleaned = value.replace(/\D/g, "");
    if (!cleaned) {
      setDigits((prev) => {
        const next = [...prev];
        next[index] = "";
        return next;
      });
      return;
    }

    const chars = cleaned.slice(0, 6 - index).split("");
    setDigits((prev) => {
      const next = [...prev];
      chars.forEach((char, offset) => {
        next[index + offset] = char;
      });
      return next;
    });

    const focusIndex = Math.min(index + chars.length, 5);
    inputsRef.current[focusIndex]?.focus();
  }

  function onKeyDown(index: number, e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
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
        aria-labelledby="withdrawal-approve-title"
        className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#EAECF0]">
              <ShieldTickIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="withdrawal-approve-title"
                className="font-dm text-[18px] font-semibold leading-7 tracking-[-0.36px] text-black"
              >
                Confirm it&apos;s you
              </h2>
              <p className="mt-1 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                Approving money movements needs your two-factor code.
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
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Action</span>
              <span className="text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                Approve &amp; send {item.reference}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Amount</span>
              <span className="text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {item.amount} to {item.destination}
              </span>
            </div>
          </div>

          <div>
            <p className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Enter the 6-digit code from your authenticator app
            </p>
            <div className="mt-3 flex gap-2.5">
              {digits.map((digit, index) => (
                <input
                  key={index}
                  ref={(el) => {
                    inputsRef.current[index] = el;
                  }}
                  inputMode="numeric"
                  autoComplete={index === 0 ? "one-time-code" : "off"}
                  maxLength={6}
                  value={digit}
                  onChange={(e) => updateDigit(index, e.target.value)}
                  onKeyDown={(e) => onKeyDown(index, e)}
                  onPaste={(e) => {
                    e.preventDefault();
                    updateDigit(index, e.clipboardData.getData("text"));
                  }}
                  aria-label={`Digit ${index + 1}`}
                  className="h-[52px] w-full rounded-[10px] border border-[#E7E7E7] bg-white text-center font-dm text-[20px] font-semibold tracking-[-0.4px] text-black outline-none focus:border-[#2A446B] focus:ring-2 focus:ring-[#2A446B]/15"
                />
              ))}
            </div>
            {error ? <p className="mt-2 font-dm text-[13px] text-[#D92D20]">{error}</p> : null}
          </div>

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
              {pending ? "Verifying…" : "Confirm & send"}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
