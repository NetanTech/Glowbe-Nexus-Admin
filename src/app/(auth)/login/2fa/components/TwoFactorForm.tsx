"use client";

import Link from "next/link";
import {
  ClipboardEvent,
  FormEvent,
  KeyboardEvent,
  useEffect,
  useRef,
  useState,
} from "react";
import { useRouter, useSearchParams } from "next/navigation";
import {
  assertAdmin,
  clearPre2fa,
  clearSession,
  notifyUserUpdated,
  readPre2fa,
  saveSession,
  verifyTwoFaLogin,
} from "@/lib/auth-api";

const OTP_LENGTH = 6;

export default function TwoFactorForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next") || "/dashboard";
  const [otp, setOtp] = useState<string[]>(Array(OTP_LENGTH).fill(""));
  const [focused, setFocused] = useState(0);
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const [shake, setShake] = useState(false);
  const [email, setEmail] = useState("");
  const [pre2faToken, setPre2faToken] = useState("");
  const inputsRef = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    const saved = readPre2fa();
    if (!saved?.pre2faToken) {
      router.replace("/login");
      return;
    }
    setPre2faToken(saved.pre2faToken);
    setEmail(saved.email || "");
  }, [router]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    const nextOtp = [...otp];
    nextOtp[index] = digit;
    setOtp(nextOtp);
    if (digit && index < OTP_LENGTH - 1) {
      inputsRef.current[index + 1]?.focus();
    }
  }

  function onKeyDown(index: number, e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      inputsRef.current[index - 1]?.focus();
    }
  }

  function onPaste(e: ClipboardEvent<HTMLInputElement>) {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, OTP_LENGTH);
    if (!pasted) return;
    const nextOtp = Array(OTP_LENGTH)
      .fill("")
      .map((_, i) => pasted[i] || "");
    setOtp(nextOtp);
    const focusIndex = Math.min(pasted.length, OTP_LENGTH - 1);
    inputsRef.current[focusIndex]?.focus();
  }

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const code = otp.join("");
    if (code.length < OTP_LENGTH) {
      setError("Enter the 6-digit code from your authenticator app.");
      setShake(true);
      window.setTimeout(() => setShake(false), 360);
      return;
    }
    if (!pre2faToken) {
      router.replace("/login");
      return;
    }

    setError("");
    setPending(true);
    try {
      const result = await verifyTwoFaLogin(pre2faToken, code);
      if (result.data?.user && !assertAdmin(result.data.user)) {
        clearSession();
        clearPre2fa();
        setError("Staff access only");
        return;
      }
      if (result.data?.accessToken && result.data.refreshToken) {
        saveSession(result.data.accessToken, result.data.refreshToken);
        if (result.data.user) notifyUserUpdated(result.data.user);
      }
      clearPre2fa();
      router.push(nextPath.startsWith("/") ? nextPath : "/dashboard");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not verify that code");
      setShake(true);
      window.setTimeout(() => setShake(false), 360);
    } finally {
      setPending(false);
    }
  }

  return (
    <div className="mx-auto w-full max-w-[400px]">
      <h1 className="font-dm text-[28px] font-bold tracking-tight text-foreground sm:text-[32px]">
        Two-factor verification
      </h1>
      <p className="mt-2 text-[14px] leading-relaxed text-muted">
        Enter the 6-digit code from your authenticator app
        {email ? (
          <>
            {" "}
            for <span className="font-medium text-foreground">{email}</span>
          </>
        ) : null}
        .
      </p>

      <form onSubmit={onSubmit} className="mt-8">
        <div className={`flex justify-between gap-2 sm:gap-3 ${shake ? "otp-shake" : ""}`}>
          {otp.map((digit, index) => (
            <input
              key={index}
              ref={(el) => {
                inputsRef.current[index] = el;
              }}
              inputMode="numeric"
              autoComplete={index === 0 ? "one-time-code" : "off"}
              maxLength={1}
              value={digit}
              disabled={pending}
              onChange={(e) => updateDigit(index, e.target.value)}
              onKeyDown={(e) => onKeyDown(index, e)}
              onPaste={onPaste}
              onFocus={() => setFocused(index)}
              className={`h-14 w-12 rounded-xl text-center text-lg font-semibold outline-none transition duration-200 sm:h-16 sm:w-14 ${
                digit ? "otp-pop border border-brand bg-white" : ""
              } ${
                focused === index
                  ? "border-2 border-[#3B5BDB] bg-white"
                  : digit
                    ? "border border-brand bg-white"
                    : "border border-transparent bg-[#F3F4F6]"
              } focus:border-2 focus:border-[#3B5BDB] focus:bg-white`}
              aria-label={`Digit ${index + 1}`}
            />
          ))}
        </div>

        {error ? <p className="mt-4 text-[13px] text-red-600">{error}</p> : null}

        <button
          type="submit"
          disabled={pending}
          className="mt-6 w-full rounded-xl bg-brand px-4 py-3.5 text-sm font-semibold text-white transition hover:bg-brand-soft disabled:opacity-70"
        >
          {pending ? "Verifying..." : "Verify and continue"}
        </button>
      </form>

      <div className="mt-6 flex items-center justify-center gap-5 text-[13px] font-medium">
        <Link href="/login" className="text-[#3B5BDB]" onClick={() => clearPre2fa()}>
          Back to sign in
        </Link>
      </div>
    </div>
  );
}
