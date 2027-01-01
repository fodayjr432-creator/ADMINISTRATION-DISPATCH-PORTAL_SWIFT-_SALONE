"use client";

import { AlertCircle, Eye, EyeOff, Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { z } from "zod";

import { Button } from "@/components/ui/button";
import { useAuth } from "@/features/auth/auth-context";
import { getSupabaseBrowserClient } from "@/lib/supabase/client";

const loginSchema = z.object({
  email: z.email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});

export function LoginForm() {
  const router = useRouter();
  const { session, identity, identityLoading, identityError, signOut } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pendingAccessToken, setPendingAccessToken] = useState<string | null>(null);
  const isMatchingSession =
    Boolean(session?.access_token) &&
    (!pendingAccessToken || session?.access_token === pendingAccessToken);
  const isPendingIdentity = Boolean(
    isMatchingSession && identityLoading && pendingAccessToken,
  );
  const notAuthorized = Boolean(
    isMatchingSession &&
      !identityLoading &&
      (identity?.is_platform_staff === false || identityError?.status === 403),
  );
  const unsupportedIdentityRole = Boolean(
    isMatchingSession &&
      !identityLoading &&
      identity?.is_platform_staff &&
      !identity.platform_role &&
      !identityError,
  );
  const visibleError =
    error ??
    (isMatchingSession
      ? identityError?.message ??
        (unsupportedIdentityRole
          ? "The backend returned a staff identity with no supported platform role."
          : null)
      : null);

  useEffect(() => {
    if (
      !session?.access_token ||
      identityLoading ||
      (pendingAccessToken && session.access_token !== pendingAccessToken)
    ) {
      return;
    }

    if (identity?.is_platform_staff && identity.platform_role) {
      const destination = {
        executive: "/dashboard",
        central: "/bookings",
        finance: "/finance",
        staff: "/staff",
      }[identity.platform_role];
      router.replace(destination);
      router.refresh();
    }
  }, [
    identity,
    identityError,
    identityLoading,
    pendingAccessToken,
    router,
    session?.access_token,
  ]);

  const handleSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const parsed = loginSchema.safeParse({ email, password });
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message ?? "Check your details and try again.");
      return;
    }

    setLoading(true);

    try {
      const client = getSupabaseBrowserClient();
      const { data, error: signInError } = await client.auth.signInWithPassword({
        email: parsed.data.email,
        password: parsed.data.password,
      });

      if (signInError) {
        const message = signInError.message.toLowerCase();
        setError(
          message.includes("invalid login credentials") ||
            message.includes("invalid email or password")
            ? "Email or password is incorrect."
            : signInError.message,
        );
        setLoading(false);
        return;
      }

      if (!data.session?.access_token) {
        setError("Sign-in completed without an active access token. Please try again.");
        setLoading(false);
        return;
      }

      setPendingAccessToken(data.session.access_token);
      setLoading(false);
    } catch (submitError) {
      setError(
        submitError instanceof Error
          ? submitError.message
          : "Unable to sign in. Please try again.",
      );
      setLoading(false);
    }
  };

  if (notAuthorized) {
    return (
      <div className="space-y-4">
        <div
          role="alert"
          className="rounded-md border border-danger-100 bg-danger-50 px-3 py-3 text-sm text-danger-600"
        >
          Not authorised. This account is not a backend-authorized platform staff identity.
        </div>
        <Button
          variant="secondary"
          className="w-full"
          onClick={async () => {
            await signOut();
            setPendingAccessToken(null);
            setPassword("");
            setError(null);
          }}
        >
          Sign out
        </Button>
      </div>
    );
  }

  return (
    <form className="space-y-4" onSubmit={handleSubmit} noValidate>
      <div className="space-y-2">
        <label
          htmlFor="email"
          className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted"
        >
          Email address
        </label>
        <input
          id="email"
          name="email"
          type="email"
          autoComplete="email"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          disabled={loading}
          className="h-11 w-full rounded-md border border-line bg-white px-3 text-sm text-ink placeholder:text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-surface-muted"
          placeholder="staff@swiftsalone.gov"
        />
      </div>

      <div className="space-y-2">
        <label
          htmlFor="password"
          className="block text-xs font-semibold uppercase tracking-[0.12em] text-muted"
        >
          Password
        </label>
        <div className="relative">
          <input
            id="password"
            name="password"
            type={showPassword ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            disabled={loading}
            className="h-11 w-full rounded-md border border-line bg-white px-3 pr-11 text-sm text-ink placeholder:text-muted focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-100 disabled:bg-surface-muted"
            placeholder="Enter your password"
          />
          <button
            type="button"
            onClick={() => setShowPassword((value) => !value)}
            aria-label={showPassword ? "Hide password" : "Show password"}
            className="absolute inset-y-0 right-0 flex w-11 items-center justify-center text-muted hover:text-ink"
          >
            {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {visibleError && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-md border border-danger-100 bg-danger-50 px-3 py-2.5 text-xs text-danger-600"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{visibleError}</span>
        </div>
      )}

      {session && (identityError || unsupportedIdentityRole) && (
        <Button
          variant="secondary"
          className="w-full"
          onClick={async () => {
            await signOut();
            setPendingAccessToken(null);
            setPassword("");
            setError(null);
          }}
        >
          Sign out
        </Button>
      )}

      <Button
        type="submit"
        size="lg"
        className="w-full"
        disabled={loading || isPendingIdentity}
      >
        {loading || isPendingIdentity ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            {isPendingIdentity ? "Verifying identity..." : "Signing in..."}
          </>
        ) : (
          "Sign in"
        )}
      </Button>

      <p className="pt-1 text-center text-[11px] leading-relaxed text-muted">
        Authorized administrative access only. Your role, permissions and regional
        scope are enforced by the Django backend.
      </p>
    </form>
  );
}
