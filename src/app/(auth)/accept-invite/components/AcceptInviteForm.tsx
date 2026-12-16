"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";

export default function AcceptInviteForm() {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [error, setError] = useState("");

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    const password = String(form.get("password") || "");
    const confirm = String(form.get("confirmPassword") || "");

    setError("");
    if (password.length < 8) {
      setError("Use at least 8 characters for your password.");
      return;
    }
    if (password !== confirm) {
      setError("Passwords do not match.");
      return;
    }

    setPending(true);
    // Invite token acceptance API is not live yet. After first admin sign-in,
    // the console forces Google Authenticator enrollment at /setup-2fa.
    router.push(
      `/login?next=${encodeURIComponent("/setup-2fa")}&message=${encodeURIComponent(
        "Sign in with your staff account, then finish Google Authenticator setup.",
      )}`,
    );
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <span className="inline-flex items-center rounded-full bg-[#E8F8EF] px-3 py-1 text-[12px] font-medium text-[#1B7A45]">
        Admin invite
      </span>

      <h1 className="mt-4 font-dm text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Set up your admin account
      </h1>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        Create a password, sign in, then enroll Google Authenticator. 2FA is required for every admin
        before the console unlocks.
      </p>

      <form onSubmit={onSubmit} className="mt-8 space-y-4">
        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Work email</span>
          <input
            name="email"
            type="email"
            readOnly
            defaultValue="amaka.okafor@glowbenexus.com"
            className="w-full cursor-default rounded-xl border border-line bg-[#F7F8FA] px-4 py-3 text-sm text-foreground outline-none"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">Create password</span>
          <input
            required
            name="password"
            type="password"
            autoComplete="new-password"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-brand"
          />
        </label>

        <label className="block">
          <span className="mb-1.5 block text-[13px] font-medium text-foreground">
            Confirm password
          </span>
          <input
            required
            name="confirmPassword"
            type="password"
            autoComplete="new-password"
            className="w-full rounded-xl border border-line bg-white px-4 py-3 text-sm text-foreground outline-none transition focus:border-brand"
          />
        </label>

        {error ? <p className="text-[13px] text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-2 w-full rounded-xl bg-brand px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-soft disabled:opacity-70"
        >
          {pending ? "Continuing..." : "Continue to sign in & 2FA"}
        </button>
      </form>
    </div>
  );
}
