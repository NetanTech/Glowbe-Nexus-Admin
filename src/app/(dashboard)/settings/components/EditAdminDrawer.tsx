"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AdminMember, AdminRole } from "./settings-data";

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

function KeyIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <circle cx="5" cy="9" r="2.5" stroke="#242424" strokeWidth="1.1" />
      <path
        d="M7 7.5 11.5 3M10 3.2l1.3 1.3M9.2 4.5l.9.9"
        stroke="#242424"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <rect x="1.5" y="2" width="11" height="7.5" rx="1.2" stroke="#242424" strokeWidth="1.1" />
      <path d="M5 12h4M7 9.5V12" stroke="#242424" strokeWidth="1.1" strokeLinecap="round" />
    </svg>
  );
}

function SendIcon() {
  return (
    <svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden>
      <path
        d="M12.5 1.5 6.2 7.8M12.5 1.5 8.5 12.5 6.2 7.8 1.5 5.5l11-4Z"
        stroke="#242424"
        strokeWidth="1.1"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ROLE_OPTIONS: { role: AdminRole; description: string }[] = [
  { role: "Admin", description: "Day-to-day operations" },
  {
    role: "Super Admin",
    description: "Everything, plus reports, activity log and admin management",
  },
];

export default function EditAdminDrawer({
  member,
  onClose,
  onDeactivate,
  onSave,
}: {
  member: AdminMember;
  onClose: () => void;
  onDeactivate: () => void;
  onSave: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [role, setRole] = useState<AdminRole>(member.role);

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
        aria-labelledby="edit-admin-title"
        className="absolute inset-y-3 right-3 flex w-full max-w-[520px] flex-col rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
      >
        <div className="flex items-start gap-3">
          <div className="min-w-0 flex-1">
            <h2
              id="edit-admin-title"
              className="font-dm text-[20px] font-semibold tracking-[-0.4px] text-black"
            >
              {member.name}
            </h2>
            <p className="mt-1 font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              {member.email} · added {member.addedOn}
            </p>
          </div>
          <span
            className={`inline-flex h-6 shrink-0 items-center rounded-full px-3 text-[14px] ${
              member.status === "Active"
                ? "bg-[#E7F5EC] text-[#0E8938]"
                : "bg-[#FFFBE7] text-[#DD9316]"
            }`}
          >
            {member.status}
          </span>
          <button
            type="button"
            aria-label="Close"
            onClick={onClose}
            className="rounded-full bg-[#F9F9F9] p-2"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-5 space-y-2">
          <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">Role</p>
          {ROLE_OPTIONS.map((option) => {
            const active = role === option.role;
            return (
              <button
                key={option.role}
                type="button"
                onClick={() => setRole(option.role)}
                className={`flex w-full items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left ${
                  active
                    ? "border-[1.5px] border-[#2A446B] bg-[#EAECF0]"
                    : "border border-[#E7E7E7] bg-white"
                }`}
              >
                <span className="min-w-0 flex-1">
                  <span className="block font-dm text-[14px] font-medium tracking-[-0.28px] text-black">
                    {option.role}
                  </span>
                  <span className="mt-0.5 block font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                    {option.description}
                  </span>
                </span>
                <span
                  className={`inline-flex size-[18px] shrink-0 items-center justify-center rounded-full border ${
                    active ? "border-[#2A446B] bg-[#2A446B]" : "border-[#D0D5DD] bg-white"
                  }`}
                >
                  {active ? <span className="size-2 rounded-full bg-white" /> : null}
                </span>
              </button>
            );
          })}
        </div>

        <div className="mt-5 space-y-3">
          <p className="font-dm text-[14px] font-semibold tracking-[-0.28px] text-black">Security</p>
          <div className="flex items-center justify-between gap-3">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              Two-factor
            </span>
            <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
              {member.twoFactor}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              Last sign-in
            </span>
            <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
              {member.lastSignIn}
              {member.location ? ` · ${member.location}` : ""}
            </span>
          </div>
          <div className="flex items-center justify-between gap-3">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#6C6C6C]">
              Active sessions
            </span>
            <span className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
              {member.sessions ?? "—"}
            </span>
          </div>
        </div>

        <div className="mt-5 flex flex-wrap gap-2.5">
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-3 py-2 font-dm text-[12px] font-medium tracking-[-0.24px] text-[#242424] hover:bg-[#F9F9F9]"
          >
            <KeyIcon />
            Reset 2FA
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-3 py-2 font-dm text-[12px] font-medium tracking-[-0.24px] text-[#242424] hover:bg-[#F9F9F9]"
          >
            <MonitorIcon />
            Sign out everywhere
          </button>
          <button
            type="button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#E7E7E7] px-3 py-2 font-dm text-[12px] font-medium tracking-[-0.24px] text-[#242424] hover:bg-[#F9F9F9]"
          >
            <SendIcon />
            Send password reset
          </button>
        </div>

        <div className="mt-auto flex gap-3 pt-8">
          <button
            type="button"
            onClick={onDeactivate}
            className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#FBE9E9] font-dm text-[16px] font-medium tracking-[-0.32px] text-[#C1231D] hover:bg-[#f7d7d7]"
          >
            Deactivate
          </button>
          <button
            type="button"
            onClick={onSave}
            className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#2A446B] font-dm text-[16px] font-medium tracking-[-0.32px] text-white hover:bg-[#243c5e]"
          >
            Save changes
          </button>
        </div>
      </aside>
    </div>,
    document.body,
  );
}
