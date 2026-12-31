"use client";

import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";

const schema = z
  .object({
    fullName: z.string().min(2, "Enter your full name."),
    email: z.email("Enter a valid email address."),
    password: z.string().min(8, "Password must be at least 8 characters."),
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

export function SetupScreen() {
  const router = useRouter();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);
    const parsed = schema.safeParse({ fullName, email, password, confirmPassword });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details.");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch("/api/admin/setup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: parsed.data.email,
          password: parsed.data.password,
          full_name: parsed.data.fullName,
        }),
      });
      const payload = await res.json().catch(() => null);
      if (!res.ok) {
        const msg =
          payload && typeof payload === "object" && "error" in payload
            ? (payload as { error?: { message?: string } }).error?.message ??
              "Setup failed."
            : "Setup failed.";
        setError(msg);
        setLoading(false);
        return;
      }
      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to complete setup.");
      setLoading(false);
    }
  };

  if (success) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md space-y-4 text-center">
          <h1 className="text-2xl font-semibold">Super Administrator created</h1>
          <p className="text-sm text-muted">
            The initial administrator account has been created. Please sign in.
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
          <label htmlFor="password" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Password</label>
          <div className="relative">
            <input id="password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => setPassword(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 pr-11 text-sm" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
        </div>
        <div className="space-y-2">
          <label htmlFor="confirmPassword" className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted">Confirm password</label>
          <input id="confirmPassword" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} disabled={loading} className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm" />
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
