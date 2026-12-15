"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function LockIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M4.5 7.5V6a4.5 4.5 0 0 1 9 0v1.5"
        stroke="#0E8938"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12.75 15.75H5.25c-2.25 0-3-.75-3-3v-2.25c0-2.25.75-3 3-3h7.5c2.25 0 3 .75 3 3v2.25c0 2.25-.75 3-3 3Z"
        stroke="#0E8938"
        strokeWidth="1.125"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M12 12h.008M9 12h.008M6 12h.008"
        stroke="#0E8938"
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

export default function UnfreezeAccountModal({
  userName,
  frozenOn = "28 Nov 2026 by Chidi E.",
  reason = "Suspicious activity under investigation",
  onClose,
  onConfirm,
}: {
  userName: string;
  frozenOn?: string;
  reason?: string;
  onClose: () => void;
  onConfirm?: (payload: { note: string }) => Promise<void> | void;
}) {
  const [note, setNote] = useState(
    "Identity re-confirmed by phone; activity was the user travelling.",
  );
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
        aria-label={`Unfreeze ${userName}'s account`}
        className="w-full max-w-[420px] rounded-xl bg-white p-4 shadow-[0px_16px_24px_-4px_rgba(16,25,40,0.08),0px_6px_8px_-4px_rgba(16,25,40,0.04)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-3.5">
          <div className="flex items-start gap-2.5">
            <span className="inline-flex shrink-0 items-center justify-center rounded-lg bg-[#E7F5EC] p-2">
              <LockIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2 className="text-[16px] font-medium leading-6 tracking-[-0.32px] text-black">
                Unfreeze {userName}&apos;s account?
              </h2>
              <p className="mt-0.5 text-[13px] leading-5 tracking-[-0.26px] text-[#6C6C6C]">
                They&apos;ll be able to sign in, transact and withdraw again.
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

          <div className="flex flex-col gap-2 rounded-[10px] bg-[#F9F9F9] p-3 text-[13px] leading-5 tracking-[-0.26px]">
            <div className="flex items-start justify-between gap-3">
              <span className="shrink-0 text-[#6C6C6C]">Frozen on</span>
              <span className="text-right font-medium text-black">{frozenOn}</span>
            </div>
            <div className="flex items-start justify-between gap-3">
              <span className="shrink-0 text-[#6C6C6C]">Reason</span>
              <span className="text-right font-medium text-black">{reason}</span>
            </div>
          </div>

          <label className="flex w-full flex-col gap-1.5">
            <span className="inline-flex gap-1 text-[13px] leading-5 tracking-[-0.26px] text-[#242424]">
              Resolution note
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="h-[72px] w-full resize-none rounded-lg border border-[#2A446B] bg-white px-3 py-2.5 text-[14px] leading-5 tracking-[-0.28px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <div className="flex items-start gap-2 rounded-lg bg-[#EAECF0] px-3 py-2.5">
            <span className="mt-0.5 shrink-0">
              <InfoCircleIcon />
            </span>
            <p className="text-[11px] leading-[18px] tracking-[-0.22px] text-[#1E304C]">
              The user is emailed and the action is recorded in the activity log.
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
                  await onConfirm({ note });
                  onClose();
                } catch (err) {
                  setError(err instanceof Error ? err.message : "Could not unfreeze");
                } finally {
                  setPending(false);
                }
              }}
              className="flex flex-1 items-center justify-center rounded-lg bg-[#2A446B] px-4 py-2 text-[14px] font-medium leading-5 tracking-[-0.28px] text-white hover:bg-[#1E304C] disabled:opacity-60"
            >
              {pending ? "Unfreezing…" : "Unfreeze account"}
            </button>
          </div>
          {error ? <p className="text-[13px] text-red-600">{error}</p> : null}
        </div>
      </div>
    </div>,
    document.body,
  );
}
