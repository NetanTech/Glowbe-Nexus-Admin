"use client";

import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import type { AdminRole } from "./settings-data";

function CloseIcon() {
  return (
    <svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden>
      <path d="M4 8h8M8 12V4" stroke="#242424" strokeWidth="1.125" strokeLinecap="round" />
    </svg>
  );
}

function UserEditIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 22 22" fill="none" aria-hidden>
      <path
        d="M11 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7Z"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M4.5 18.5c.8-2.6 3.2-4.5 6.5-4.5"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="m13.5 14.5 3.8 3.8M17.3 14.5l-3.8 3.8"
        stroke="#2A446B"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

function ShieldTickIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 2.5 3.5 4.8v4.2c0 3.4 2.3 5.6 5.5 6.5 3.2-.9 5.5-3.1 5.5-6.5V4.8L9 2.5Z"
        stroke="#2A446B"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="m6.8 9 1.5 1.5 3-3"
        stroke="#2A446B"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const ROLE_OPTIONS: { role: AdminRole; description: string }[] = [
  {
    role: "Admin",
    description: "Day-to-day operations: users, payments, academy and support.",
  },
  {
    role: "Super Admin",
    description: "Everything, plus reports, the activity log and admin management.",
  },
];

export default function InviteAdminModal({
  onClose,
  onConfirm,
}: {
  onClose: () => void;
  onConfirm: () => void;
}) {
  const [mounted, setMounted] = useState(false);
  const [fullName, setFullName] = useState("Bisi Ojo");
  const [email, setEmail] = useState("bisi.ojo@glowbenexus.com");
  const [role, setRole] = useState<AdminRole>("Admin");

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

  const canSubmit = fullName.trim().length > 0 && email.trim().length > 0;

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
        aria-labelledby="invite-admin-title"
        className="w-full max-w-[500px] rounded-2xl bg-white p-6 shadow-[0px_24px_32px_-4px_rgba(16,25,40,0.08),0px_8px_8px_-4px_rgba(16,25,40,0.03)]"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex flex-col gap-5">
          <div className="flex items-start gap-3">
            <span className="inline-flex size-[42px] shrink-0 items-center justify-center rounded-[10px] bg-[#F5F7FA]">
              <UserEditIcon />
            </span>
            <div className="min-w-0 flex-1">
              <h2
                id="invite-admin-title"
                className="font-dm text-[18px] font-semibold leading-7 tracking-[-0.36px] text-black"
              >
                Invite an admin
              </h2>
              <p className="mt-1 font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
                They&apos;ll get an email to set a password and enrol 2FA.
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

          <label className="flex flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Full name
            </span>
            <input
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 font-dm text-[16px] tracking-[-0.32px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <label className="flex flex-col gap-2">
            <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
              Work email
            </span>
            <input
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="h-11 w-full rounded-[10px] border border-[#E7E7E7] bg-white px-3.5 font-dm text-[16px] tracking-[-0.32px] text-[#242424] outline-none focus:border-[#2A446B]"
            />
          </label>

          <div className="space-y-2">
            <p className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">Role</p>
            <div className="space-y-2">
              {ROLE_OPTIONS.map((option) => {
                const active = role === option.role;
                return (
                  <button
                    key={option.role}
                    type="button"
                    onClick={() => setRole(option.role)}
                    className={`flex w-full items-center gap-3 rounded-[10px] border px-3.5 py-3 text-left ${
                      active
                        ? "border-[#2A446B] bg-[#EAECF0]"
                        : "border-[#E7E7E7] bg-white hover:bg-[#F9F9F9]"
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
                      {active ? (
                        <span className="size-2 rounded-full bg-white" />
                      ) : null}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex items-start gap-2.5 rounded-[10px] bg-[#F5F7FA] px-3.5 py-3">
            <span className="mt-0.5 shrink-0">
              <ShieldTickIcon />
            </span>
            <p className="font-dm text-[12px] leading-5 tracking-[-0.24px] text-[#505050]">
              Two-factor authentication is mandatory for every admin.
            </p>
          </div>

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
              disabled={!canSubmit}
              onClick={onConfirm}
              className="flex h-12 flex-1 items-center justify-center rounded-lg bg-[#2A446B] font-dm text-[16px] font-medium tracking-[-0.32px] text-white hover:bg-[#243c5e] disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send invite
            </button>
          </div>
        </div>
      </div>
    </div>,
    document.body,
  );
}
