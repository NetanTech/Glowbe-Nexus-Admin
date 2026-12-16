"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AttentionShieldIcon } from "@/app/(dashboard)/dashboard/components/attention-icons";
import {
  USER_UPDATED_EVENT,
  clearSession,
  fetchCurrentUser,
  getCachedUser,
  initialsFromName,
  type CurrentUser,
} from "@/lib/auth-api";
import { panel } from "./ui";

function UserIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M12 12a5 5 0 1 0 0-10 5 5 0 0 0 0 10Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M20.59 22c0-3.87-3.85-7-8.59-7s-8.59 3.13-8.59 7"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ActivityIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M6.88 18.15v-2.07M12 18.15v-4.14M17.12 18.15v-6.22M17.12 5.85l-.46.54a18.882 18.882 0 0 1-9.78 6.04"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
      <path
        d="M14.19 5.85h2.93v2.92"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M9 22h6c5 0 7-2 7-7V9c0-5-2-7-7-7H9C4 2 2 4 2 9v6c0 5 2 7 7 7Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function SignOutIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden>
      <path
        d="M17.44 14.62 20 12.06l-2.56-2.56M9.76 12.06h10.17M11.76 20c-4.42 0-8-3-8-8s3.58-8 8-8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeMiterlimit="10"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

const MENU_LINK =
  "flex items-center gap-3 px-5 py-2.5 text-[14px] font-medium text-[#101828] hover:bg-[#F9FAFB]";

export default function AccountMenu() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(getCachedUser());
  const menuRef = useRef<HTMLDivElement>(null);
  const fullName = user?.name || "Staff";
  const email = user?.email || "";
  const initials = initialsFromName(fullName);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      const next = await fetchCurrentUser();
      if (!cancelled && next) setUser(next);
    })();
    const onUser = (e: Event) => {
      const detail = (e as CustomEvent<CurrentUser>).detail;
      if (detail) setUser(detail);
    };
    window.addEventListener(USER_UPDATED_EVENT, onUser);
    return () => {
      cancelled = true;
      window.removeEventListener(USER_UPDATED_EVENT, onUser);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onPointer = (e: MouseEvent) => {
      if (!menuRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function logout() {
    setOpen(false);
    clearSession();
    router.push("/login");
  }

  return (
    <div ref={menuRef} className="relative">
      <button
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label="Account menu"
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2.5 rounded-full bg-[#F2F4F7] py-1 pl-1 pr-3 hover:bg-[#E4E7EC]"
      >
        <span className="flex h-9 w-9 items-center justify-center overflow-hidden rounded-full bg-[#17253B] text-[13px] font-semibold text-white">
          {initials}
        </span>
        <span className="hidden text-[13px] font-semibold text-[#101828] sm:block">{fullName}</span>
        <svg
          width="12"
          height="12"
          viewBox="0 0 12 12"
          fill="none"
          aria-hidden
          className={`hidden text-[#667085] transition-transform sm:block ${open ? "rotate-180" : ""}`}
        >
          <path
            d="M2.5 4.5 6 8l3.5-3.5"
            stroke="currentColor"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      </button>

      {open ? (
        <div role="menu" className={`absolute right-0 z-50 mt-3 w-[300px] ${panel}`}>
          <div className="flex items-center gap-3.5 px-5 pt-5 pb-4">
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-[#17253B] text-[14px] font-semibold text-white">
              {initials}
            </span>
            <div className="min-w-0">
              <p className="truncate text-[15px] font-semibold leading-5 text-[#101828]">{fullName}</p>
              <p className="mt-1 truncate text-[13px] leading-4 text-[#667085]">{email}</p>
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-[#ECFDF3] px-2.5 py-0.5 text-[11px] font-semibold text-[#027A48]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#12B76A]" aria-hidden />
                Admin
              </span>
            </div>
          </div>

          <div className="border-t border-[#EAECF0] py-2">
            <Link href="/settings" role="menuitem" onClick={() => setOpen(false)} className={MENU_LINK}>
              <span className="text-[#667085]">
                <UserIcon />
              </span>
              My account
            </Link>
            <Link
              href="/settings#two-factor"
              role="menuitem"
              onClick={() => setOpen(false)}
              className={MENU_LINK}
            >
              <span className="text-[#667085]">
                <AttentionShieldIcon />
              </span>
              Two-factor &amp; sessions
            </Link>
            <Link href="/dashboard" role="menuitem" onClick={() => setOpen(false)} className={MENU_LINK}>
              <span className="text-[#667085]">
                <ActivityIcon />
              </span>
              My activity
            </Link>
          </div>

          <div className="border-t border-[#EAECF0] py-2">
            <button
              type="button"
              role="menuitem"
              onClick={logout}
              className="flex w-full items-center gap-3 px-5 py-2.5 text-left text-[14px] font-medium text-[#D92D20] hover:bg-[#FEF3F2]"
            >
              <SignOutIcon />
              Sign out
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}
