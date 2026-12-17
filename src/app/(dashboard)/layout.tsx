import { Suspense } from "react";
import DashboardFrame from "./DashboardFrame";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-screen items-center justify-center bg-brand text-sm text-white/80">
          Checking staff session...
        </div>
      }
    >
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
