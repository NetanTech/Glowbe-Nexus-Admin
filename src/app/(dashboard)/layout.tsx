import { Suspense } from "react";
import DashboardFrame from "./DashboardFrame";

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={null}
    >
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
