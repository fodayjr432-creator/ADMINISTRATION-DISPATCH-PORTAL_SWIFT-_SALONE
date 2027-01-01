"use client";

import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { setupSchema } from "@/lib/setup";

export function SetupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [bootstrapToken, setBootstrapToken] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const idempotencyAttempt = useRef<{
    fingerprint: string;
    key: string;
  } | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [replay, setReplay] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const parsed = setupSchema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    if (!bootstrapToken.trim()) {
      setError("Enter the bootstrap token provided by the system owner.");
      return;
    }
    setLoading(true);
    try {
      const fingerprint = JSON.stringify({
        email: parsed.data.email,
        password: parsed.data.password,
        password_confirmation: parsed.data.confirmPassword,
        full_name: parsed.data.fullName,
        bootstrap_token: bootstrapToken,
      });
      if (
        !idempotencyAttempt.current ||
        idempotencyAttempt.current.fingerprint !== fingerprint
      ) {
        const nextKey =
          typeof crypto !== "undefined" && "randomUUID" in crypto
            ? crypto.randomUUID()
            : `setup-${Date.now()}-${Math.random().toString(36).slice(2)}`;
        idempotencyAttempt.current = { fingerprint, key: nextKey };
      }
      const idempotencyKey = idempotencyAttempt.current.key;
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        body: JSON.stringify({
          email: parsed.data.email,
          password: parsed.data.password,
          password_confirmation: parsed.data.confirmPassword,
          full_name: parsed.data.fullName,
          bootstrap_token: bootstrapToken,
        }),
        headers: {
          "Content-Type": "application/json",
          "Idempotency-Key": idempotencyKey,
        },
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        let msg = "Setup failed.";
        if (payload && typeof payload === "object") {
          const record = payload as {
            detail?: unknown;
            error?: { message?: unknown };
          };
          if (typeof record.detail === "string") {
            msg = record.detail;
          } else if (typeof record.error?.message === "string") {
            msg = record.error.message;
          }
        }
        setError(msg);
        setLoading(false);
        return;
      }
      setReplay(
        payload &&
          typeof payload === "object" &&
          "idempotent_replay" in payload &&
          payload.idempotent_replay === true,
      );
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete setup.");
      setLoading(false);
    } finally {
      setBootstrapToken("");
    }
  };

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold">Super Administrator created</h1>
          <p className="text-sm text-muted">
            {replay
              ? "The initial administrator setup was already completed and replayed safely. Please sign in."
              : "The initial administrator account has been created. Please sign in."}
          </p>
          <Button onClick={() => router.replace("/login")}>Go to sign in</Button>
        </div>
      </main>
    );
  }

  return (
    <main className="flex min-h-screen items-center justify-center p-8">
      <form className="w-full max-w-md space-y-4" onSubmit={handleSubmit} noValidate>
        <h1 className="text-2xl font-semibold">Create Super Administrator</h1>
        <div className="space-y-2">
          <label htmlFor="fullName" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Full name</label>
          <input id="fullName" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm" />
        </div>
        <div className="space-y-2">
          <label htmlFor="email" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Email address</label>
          <input id="email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm" />
        </div>
        <div className="space-y-2">
          <label htmlFor="bootstrapToken" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Bootstrap token</label>
          <input
            id="bootstrapToken"
            type="password"
            autoComplete="off"
            value={bootstrapToken}
            onChange={(event) => setBootstrapToken(event.target.value)}
            disabled={loading}
            className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm"
          />
          <p className="text-[11px] leading-relaxed text-muted">
            Obtain this token from the system owner. It is sent only to the setup proxy and is not saved.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? "text" : "password"} autoComplete="new-password" value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 pr-11 text-sm" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          <p className="text-[11px] leading-relaxed text-muted">
            Use at least 12 characters with a letter and digit. It must also pass backend
            similarity and common-password checks.
          </p>
        </div>
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Confirm password</label>
          <div className="relative">
            <input id="confirmPassword" type={showConfirmPassword ? "text" : "password"} autoComplete="new-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 pr-11 text-sm" />
            <button type="button" onClick={() => setShowConfirmPassword((value) => !value)} aria-label={showConfirmPassword ? "Hide password confirmation" : "Show password confirmation"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted">
              {showConfirmPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        {error && (
          <div role="alert" className="flex items-start gap-2 rounded-md border border-danger-100 bg-danger-50 px-3 py-2.5 text-xs text-danger-600">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}
        <Button type="submit" size="lg" className="w-full" disabled={loading}>
          {loading ? (<><Loader2 className="h-4 w-4 animate-spin" /> Creating...</>) : "Create account"}
        </Button>
      </form>
    </main>
  );
}
