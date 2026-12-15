import { Suspense } from "react";
import AuthShell from "../../../components/AuthShell";
import GoogleCallback from "./components/GoogleCallback";

export default function GoogleCallbackPage() {
  return (
    <AuthShell>
      <Suspense fallback={<p className="text-sm text-muted">Finishing Google sign-in...</p>}>
        <GoogleCallback />
      </Suspense>
    </AuthShell>
  );
}
