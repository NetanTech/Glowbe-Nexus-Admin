"use client";

import { useEffect, useState, type ReactNode } from "react";
import {
  fetchAdminNotificationPrefs,
  saveAdminNotificationPrefs,
} from "@/lib/admin-notifications-api";
import { ACCOUNT_NOTIFICATIONS, ACCOUNT_SESSIONS } from "./settings-data";

function KeyIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="7" cy="13" r="3.2" stroke="#242424" strokeWidth="1.3" />
      <path
        d="M9.5 10.8 15.5 4.8M13.5 5.2l1.8 1.8M12.4 7l1.2 1.2"
        stroke="#242424"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ShieldTickIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden>
      <path
        d="M9 2.5 3.5 4.8v4.2c0 3.4 2.3 5.6 5.5 6.5 3.2-.9 5.5-3.1 5.5-6.5V4.8L9 2.5Z"
        stroke="#0E8938"
        strokeWidth="1.2"
        strokeLinejoin="round"
      />
      <path
        d="m6.8 9 1.5 1.5 3-3"
        stroke="#0E8938"
        strokeWidth="1.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MonitorIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="2" y="3" width="16" height="11" rx="1.5" stroke="#242424" strokeWidth="1.3" />
      <path d="M7 17h6M10 14v3" stroke="#242424" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function MobileIcon() {
  return (
    <svg width="20" height="20" viewBox="0 0 20 20" fill="none" aria-hidden>
      <rect x="5.5" y="2" width="9" height="16" rx="1.8" stroke="#242424" strokeWidth="1.3" />
      <path d="M9 14.5h2" stroke="#242424" strokeWidth="1.3" strokeLinecap="round" />
    </svg>
  );
}

function Toggle({
  on,
  onChange,
  label,
}: {
  on: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={on}
      aria-label={label}
      onClick={() => onChange(!on)}
      className={`relative h-5 w-9 shrink-0 rounded-full transition ${
        on ? "bg-[#2A446B]" : "bg-[#D0D5DD]"
      }`}
    >
      <span
        className={`absolute top-0.5 size-4 rounded-full bg-white transition ${
          on ? "left-[18px]" : "left-0.5"
        }`}
      />
    </button>
  );
}

function SettingsRow({
  title,
  description,
  children,
}: {
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-6 border-b border-[#E7E7E7] py-6 last:border-b-0 lg:grid-cols-[300px_minmax(0,1fr)]">
      <div>
        <h2 className="font-dm text-[16px] font-semibold tracking-[-0.32px] text-black">{title}</h2>
        <p className="mt-1.5 max-w-[300px] font-dm text-[14px] leading-5 tracking-[-0.28px] text-[#6C6C6C]">
          {description}
        </p>
      </div>
      <div className="min-w-0">{children}</div>
    </div>
  );
}

export default function MyAccountPanel() {
  const [fullName, setFullName] = useState("Tolu Bakare");
  const [email, setEmail] = useState("tolu.bakare@glowbenexus.com");
  const [notifications, setNotifications] = useState(
    Object.fromEntries(ACCOUNT_NOTIFICATIONS.map((item) => [item.id, item.defaultOn])),
  );

  useEffect(() => {
    fetchAdminNotificationPrefs()
      .then((prefs) => {
        setNotifications((prev) => ({ ...prev, ...prefs }));
      })
      .catch(() => undefined);
  }, []);

  return (
    <div className="rounded-xl border border-[#E7E7E7] bg-white px-5 sm:px-6">
      <SettingsRow
        title="Profile"
        description="Your name and photo appear on actions in the activity log."
      >
        <div className="space-y-5">
          <div className="flex items-center gap-4">
            <span className="inline-flex size-16 items-center justify-center rounded-full bg-[#1E304C] text-[18px] font-semibold text-white">
              TB
            </span>
            <button
              type="button"
              className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-3.5 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
            >
              Change photo
            </button>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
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
          </div>
        </div>
      </SettingsRow>

      <SettingsRow title="Password" description="Last changed 12 Oct 2026.">
        <div className="flex flex-wrap items-center gap-3">
          <span className="inline-flex items-center gap-2 font-dm text-[16px] tracking-[-0.32px] text-[#242424]">
            <KeyIcon />
            ••••••••••••
          </span>
          <button
            type="button"
            className="ml-auto inline-flex h-9 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-3.5 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            Change password
          </button>
        </div>
      </SettingsRow>

      <SettingsRow
        title="Two-factor authentication"
        description="Required for every admin, and asked again before sensitive actions."
      >
        <div className="flex flex-wrap items-center gap-3 rounded-[10px] border border-[#E7E7E7] bg-[#F9F9F9] px-3.5 py-3">
          <ShieldTickIcon />
          <span className="min-w-0 flex-1 font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
            Authenticator app is on · 7 of 10 backup codes left
          </span>
          <button
            type="button"
            className="inline-flex h-9 items-center justify-center rounded-lg border border-[#E7E7E7] bg-white px-3.5 text-[14px] font-medium tracking-[-0.28px] text-black hover:bg-[#F9F9F9]"
          >
            Manage
          </button>
        </div>
      </SettingsRow>

      <SettingsRow
        title="Active sessions"
        description="Signed out automatically after 30 minutes of inactivity."
      >
        <div className="space-y-3">
          {ACCOUNT_SESSIONS.map((session) => (
            <div
              key={session.id}
              className="flex items-center gap-3 rounded-[10px] border border-[#E7E7E7] px-3.5 py-3"
            >
              <span className="shrink-0 text-[#242424]">
                {session.kind === "desktop" ? <MonitorIcon /> : <MobileIcon />}
              </span>
              <div className="min-w-0 flex-1">
                <p className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#242424]">
                  {session.device}
                </p>
                <p className="mt-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#6C6C6C]">
                  {session.detail}
                </p>
              </div>
              {session.current ? (
                <span className="rounded-full bg-[#F9F9F9] px-2.5 py-0.5 font-dm text-[12px] tracking-[-0.24px] text-[#344054]">
                  This device
                </span>
              ) : (
                <button
                  type="button"
                  className="font-dm text-[14px] font-medium tracking-[-0.28px] text-[#2A446B] hover:underline"
                >
                  Sign out
                </button>
              )}
            </div>
          ))}
        </div>
      </SettingsRow>

      <SettingsRow title="Notifications" description="Choose what reaches your inbox.">
        <div className="space-y-3.5">
          {ACCOUNT_NOTIFICATIONS.map((item) => (
            <div key={item.id} className="flex items-center justify-between gap-4">
              <span className="font-dm text-[14px] tracking-[-0.28px] text-[#242424]">
                {item.label}
              </span>
              <Toggle
                label={item.label}
                on={Boolean(notifications[item.id])}
                onChange={(next) => {
                  setNotifications((prev) => {
                    const updated = { ...prev, [item.id]: next };
                    void saveAdminNotificationPrefs(updated).catch(() => {
                      setNotifications(prev);
                    });
                    return updated;
                  });
                }}
              />
            </div>
          ))}
        </div>
      </SettingsRow>
    </div>
  );
}
