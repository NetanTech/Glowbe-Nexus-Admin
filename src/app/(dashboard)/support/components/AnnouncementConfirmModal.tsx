"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";

function CloseIcon() {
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

function SendPlaneIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M19.25 2.75 9.9 12.1M19.25 2.75 13.75 19.25l-3.85-8.09L2.75 8.25l16.5-5.5Z"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function InfoIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <circle cx="9" cy="9" r="7" stroke="#2A446B" strokeWidth="1.2" />
      <path d="M9 8.2V12M9 5.8v.2" stroke="#2A446B" strokeWidth="1.2" strokeLinecap="round" />
    </svg>
  );
}

export type AnnouncementConfirmDetails = {
  title: string;
  audienceLabel: string;
  channelsLabel: string;
  whenLabel: string;
  scheduled: boolean;
};

export default function AnnouncementConfirmModal({
  details,
  onClose,
  onConfirm,
}: {
  details: AnnouncementConfirmDetails;
  onClose: () => void;
  onConfirm: () => void;
}) {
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

  const primaryLabel = details.scheduled ? "Schedule announcement" : "Send announcement";

  return createPortal(
    <div
      className="fixed inset-0 z-[150] flex items-center justify-center bg-[#121D2D]/55 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="announcement-confirm-title"
        className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#F5F7FA]">
              <SendPlaneIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="announcement-confirm-title"
                className="font-dm text-[18px] font-semibold leading-7 tracking-[-0.36px] text-black"
              >
                Send this announcement?
              </h2>
              <p className="mt-1 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                {details.title || "Untitled announcement"}
              </p>
            </div>
            <button
              type="button"
              aria-label="Close"
              onClick={onClose}
              className="rounded-full bg-[#F9F9F9] p-2"
            >
              <span className="inline-flex size-4 -rotate-45 items-center justify-center">
                <CloseIcon />
              </span>
            </button>
          </div>

          <div className="rounded-[10px] border border-[#E7E7E7] bg-[#F9F9F9] px-4 py-3.5">
            <div className="flex items-start justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                Audience
              </span>
              <span className="max-w-[60%] text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {details.audienceLabel}
              </span>
            </div>
            <div className="mt-2.5 flex items-start justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                Channels
              </span>
              <span className="max-w-[60%] text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {details.channelsLabel}
              </span>
            </div>
            <div className="mt-2.5 flex items-start justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">When</span>
              <span className="max-w-[60%] text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {details.whenLabel}
              </span>
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F5F7FA] px-3.5 py-3">
            <span className="mt-0.5 shrink-0">
              <InfoIcon />
            </span>
            <p className="min-w-0 flex-1 font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
              Emails can&apos;t be recalled once sent.
            </p>
          </div>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 flex-1 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white font-dm text-[16px] font-medium tracking-[-0.32px] text-black hover:bg-[#F9F9F9]"
            >
              Back to edit
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#17253B] font-dm text-[16px] font-medium tracking-[-0.32px] text-white hover:bg-[#121d2f]"
            >
              {primaryLabel}
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
