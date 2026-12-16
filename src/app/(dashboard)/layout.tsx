"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import AdminSidebar from "@/components/dashboard/AdminSidebar";
import AdminHeader from "@/components/dashboard/AdminHeader";
import {
  assertAdmin,
  clearSession,
  fetchCurrentUser,
  fetchTwoFaStatus,
  readAccessToken,
} from "@/lib/auth-api";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const pathname = usePathname();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      if (!readAccessToken()) {
        router.replace("/login");
        return;
      }
      const user = await fetchCurrentUser();
      if (cancelled) return;
      if (!assertAdmin(user)) {
        clearSession();
        router.replace("/login?error=" + encodeURIComponent("Staff access only"));
        return;
      }

      // Admins must enroll Google Authenticator before using the console.
      const onSetupPage = pathname === "/setup-2fa";
      try {
        const status = await fetchTwoFaStatus();
        if (cancelled) return;
        if (!status.enabled && !onSetupPage) {
          router.replace("/setup-2fa");
          return;
        }
        if (status.enabled && onSetupPage) {
          router.replace("/dashboard");
          return;
        }
      } catch {
        if (cancelled) return;
        if (!onSetupPage) {
          router.replace("/setup-2fa");
          return;
        }
      }

      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, [router, pathname]);

  if (!ready) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand text-sm text-white/80">
        Checking staff session...
      </div>
    );
  }

  return (
    <div className="flex h-screen bg-brand pt-3">
      <AdminSidebar isOpen={isSidebarOpen} onClose={() => setIsSidebarOpen(false)} />

      {isSidebarOpen ? (
        <button
          type="button"
          aria-label="Close menu"
          className="fixed inset-0 z-40 bg-black/50 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      ) : null}

      <div className="flex min-h-0 min-w-0 flex-1 flex-col overflow-hidden rounded-tl-[24px] bg-white">
        <AdminHeader onMenuClick={() => setIsSidebarOpen(true)} />
        <main className="no-scrollbar flex-1 overflow-y-auto px-4 pb-10 pt-6 sm:px-6 lg:px-8">
          {children}
        </main>
      </div>
    </div>
  );
}
