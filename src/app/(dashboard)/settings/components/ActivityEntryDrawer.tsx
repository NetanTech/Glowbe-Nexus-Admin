"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { ActivityEntry } from "./settings-data";

function CloseIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <path
        d="M5 5l10 10M15 5 5 15"
        stroke="#242424"
        strokeWidth="1.4"
        strokeLinecap="round"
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

function DetailRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <p className="shrink-0 font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">{label}</p>
      <p className="min-w-0 text-right font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
        {value}
      </p>
    </div>
  );
}

export default function ActivityEntryDrawer({
  entry,
  onClose,
}: {
  entry: ActivityEntry;
  onClose: () => void;
}) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onClose]);

  if (!mounted) return null;

  return createPortal(
    <div className="fixed inset-0 z-[140]">
      <button
        type="button"
        aria-label="Close drawer overlay"
        className="absolute inset-0 bg-[#121D2D]/55"
        onClick={onClose}
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-labelledby="activity-entry-title"
        className="absolute inset-y-3 right-3 flex w-full max-w-[560px] flex-col rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2
              id="activity-entry-title"
              className="break-all font-dm text-[20px] font-semibold tracking-[-0.4px] text-black"
            >
              {entry.action}
            </h2>
            <p className="mt-1 font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              {entry.logId}
            </p>
          </div>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-full bg-[#F9F9F9] p-2"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-5 min-h-0 flex-1 space-y-5 overflow-y-auto">
          <div className="space-y-3">
            <DetailRow label="Actor" value={`${entry.actorName} · ${entry.actorRole}`} />
            <DetailRow label="Target" value={entry.targetDetail} />
            <DetailRow label="Time" value={entry.fullTime} />
            <DetailRow label="IP address" value={`${entry.ip} · ${entry.location}`} />
            <DetailRow label="Device" value={entry.device} />
          </div>

          {entry.changes && entry.changes.length > 0 ? (
            <div>
              <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                What changed
              </p>
              <div className="mt-3 overflow-hidden rounded-[10px] border border-[#E7E7E7]">
                <div className="grid grid-cols-[1fr_1.1fr_1.1fr] border-b border-[#E7E7E7] bg-[#F9F9F9] px-3.5 py-2.5">
                  <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Field</span>
                  <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Before</span>
                  <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">After</span>
                </div>
                {entry.changes.map((change) => (
                  <div
                    key={change.field}
                    className="grid grid-cols-[1fr_1.1fr_1.1fr] items-center gap-2 border-b border-[#E7E7E7] px-3.5 py-3 last:border-b-0"
                  >
                    <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                      {change.field}
                    </span>
                    <span className="inline-flex w-fit max-w-full rounded-md bg-[#FBE9E9] px-1.5 py-0.5 font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#C1231D]">
                      {change.before}
                    </span>
                    <span className="inline-flex w-fit max-w-full rounded-md bg-[#E7F5EC] px-1.5 py-0.5 font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#0E8938]">
                      {change.after}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          ) : null}

          {entry.effect ? (
            <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F5F7FA] px-3.5 py-3">
              <span className="mt-0.5 shrink-0">
                <InfoIcon />
              </span>
              <p className="font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
                {entry.effect}
              </p>
            </div>
          ) : null}
        </div>

        <p className="pt-6 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
          Audit entries are immutable and retained for compliance.
        </p>
      </aside>
    </div>,
    document.body,
  );
}
