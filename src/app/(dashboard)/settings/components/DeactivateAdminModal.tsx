"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ADMIN_TEAM, type AdminMember } from "./settings-data";

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 8h8M8 12V4" stroke="#242424" strokeWidth="1.125" strokeLinecap="round" />
    </svg>
  );
}

function UserRemoveIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M11 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="#C1231D"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M4.5 18.5c.8-2.6 3.2-4.5 6.5-4.5M15.5 14.5l4 4M19.5 14.5l-4 4"
        stroke="#C1231D"
        strokeWidth="1.4"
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
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const REASONS = [
  "Left the company",
  "Role no longer needed",
  "Security concern",
  "Other",
] as const;

export default function DeactivateAdminModal({
  member,
  onClose,
  onConfirm,
}: {
  member: AdminMember;
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const reassignOptions = ADMIN_TEAM.filter(
    (item) => item.id !== member.id && item.status === "Active",
  );
  const [reassignTo, setReassignTo] = useState(reassignOptions[0]?.name ?? "");
  const [reason, setReason] = useState<(typeof REASONS)[number]>(REASONS[0]);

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

  const pronoun = member.name.toLowerCase().includes("amaka") ? "She" : "He";

  return createPortal(
    <div
      className="fixed inset-0 z-[160] flex items-center justify-center bg-[#121D2D]/55 p-4"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="deactivate-admin-title"
        className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#FBE9E9]">
              <UserRemoveIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="deactivate-admin-title"
                className="font-dm text-[18px] font-semibold leading-7 tracking-[-0.36px] text-black"
              >
                Deactivate {member.name}?
              </h2>
              <p className="mt-1 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                {pronoun}&apos;ll be signed out everywhere and lose access immediately.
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
            <div className="flex items-center justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">Role</span>
              <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {member.role}
              </span>
            </div>
            <div className="mt-2.5 flex items-center justify-between gap-3">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
                Open items assigned
              </span>
              <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                {member.openItems ?? "None"}
              </span>
            </div>
          </div>

          <label className="flex flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Reassign open items to
            </span>
            <span className="relative">
              <select
                value={reassignTo}
                onChange={(e) => setReassignTo(e.target.value)}
                className="h-11 w-full appearance-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 pr-10 font-dm text-[16px] tracking-[-0.32px] text-[#242424] outline-none focus:border-[#2A446B]"
              >
                {reassignOptions.map((item) => (
                  <option key={item.id} value={item.name}>
                    {item.name}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <ChevronDownIcon />
              </span>
            </span>
          </label>

          <label className="flex flex-col gap-2">
            <span className="inline-flex gap-1 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Reason
              <span className="text-[#D42620]" aria-hidden>
                *
              </span>
            </span>
            <span className="relative">
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value as (typeof REASONS)[number])}
                className="h-11 w-full appearance-none rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 pr-10 font-dm text-[16px] tracking-[-0.32px] text-[#242424] outline-none focus:border-[#2A446B]"
              >
                {REASONS.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
              <span className="pointer-events-none absolute inset-y-0 right-3 flex items-center">
                <ChevronDownIcon />
              </span>
            </span>
          </label>

          <div className="flex gap-3">
            <button
              type="button"
              onClick={onClose}
              className="flex h-12 flex-1 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white font-dm text-[16px] font-medium tracking-[-0.32px] text-black hover:bg-[#F9F9F9]"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={onConfirm}
              className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#C1231D] font-dm text-[16px] font-medium tracking-[-0.32px] text-white hover:bg-[#a61e19]"
            >
              Deactivate admin
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
