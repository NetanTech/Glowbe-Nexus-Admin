import { Suspense } from "react";
import AuthShell from "../../components/AuthShell";
import TwoFactorForm from "./components/TwoFactorForm";

export default function TwoFactorPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-muted">Loading...</p>}>
        <TwoFactorForm />
      </Suspense>
    </AuthShell>
  );
}
