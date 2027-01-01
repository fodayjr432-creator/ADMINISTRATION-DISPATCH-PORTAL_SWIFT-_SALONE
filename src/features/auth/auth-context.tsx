"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { Session, User } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";
import { ApiError, apiFetch } from "@/lib/api/client";

export type PlatformIdentity = {
  auth_user_id: string;
  platform_role: "executive" | "central" | "finance" | "staff" | null;
  is_platform_staff: boolean;
};

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  identity: PlatformIdentity | null;
  identityLoading: boolean;
  identityError: { status: number | null; message: string } | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [identity, setIdentity] = useState<PlatformIdentity | null>(null);
  const [identityLoading, setIdentityLoading] = useState(false);
  const [identityError, setIdentityError] = useState<{
    status: number | null;
    message: string;
  } | null>(null);
  const [initialError] = useState<string | null>(() => {
    try {
      getSupabaseBrowserClient();
      return null;
    } catch (clientError) {
      return (
        clientError instanceof Error
          ? clientError.message
          : "Supabase authentication is not configured."
      );
    }
  });
  const [loading, setLoading] = useState(Boolean(!initialError));
  const [error, setError] = useState<string | null>(initialError);

  useEffect(() => {
    if (initialError) return;

    let active = true;
    const client = getSupabaseBrowserClient();

    const applySession = (nextSession: Session | null) => {
      if (!active) return;
      setSession(nextSession);
      setUser(nextSession?.user ?? null);
      setLoading(false);
      setIdentity(null);
      setIdentityError(null);
      setError(null);

      if (nextSession?.access_token) {
        setIdentityLoading(true);
        void apiFetch<PlatformIdentity>("/admin/identity/me/", {
          token: nextSession.access_token,
        })
          .then((nextIdentity) => {
            if (active) setIdentity(nextIdentity);
          })
          .catch((identityError: unknown) => {
            if (!active) return;
            if (identityError instanceof ApiError && identityError.status === 401) {
              void client.auth.signOut();
              setSession(null);
              setUser(null);
              setIdentity(null);
              setIdentityLoading(false);
              setError("Your session has expired. Please sign in again.");
              setIdentityError({
                status: identityError.status,
                message: "Your session has expired. Please sign in again.",
              });
              return;
            }
            const message =
              identityError instanceof Error
                ? identityError.message
                : "Unable to verify this account.";
            setIdentityError({
              status: identityError instanceof ApiError ? identityError.status : null,
              message:
                identityError instanceof ApiError && identityError.status === 403
                  ? "This account is not authorized to access the administration portal."
                  : message,
            });
            if (identityError instanceof ApiError && identityError.status === 403) {
              setError("This account is not authorized to access the administration portal.");
            } else {
              setError(message);
            }
          })
          .finally(() => {
            if (active) setIdentityLoading(false);
          });
      } else {
        setIdentityLoading(false);
      }
    };

    client.auth
      .getSession()
      .then(({ data, error: sessionError }) => {
        if (!active) return;
        if (sessionError) setError(sessionError.message);
        applySession(data.session);
      })
      .catch(() => {
        if (active) {
          setError("Unable to read the current Supabase session.");
          setLoading(false);
        }
      });

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      applySession(nextSession);
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, [initialError]);

  const signOut = async () => {
    try {
      const client = getSupabaseBrowserClient();
      await client.auth.signOut();
    } finally {
      setSession(null);
      setUser(null);
      setIdentity(null);
      setIdentityLoading(false);
      setIdentityError(null);
    }
  };

  const value = useMemo(
    () => ({
      session,
      user,
      loading,
      error,
      identity,
      identityLoading,
      identityError,
      signOut,
    }),
    [session, user, loading, error, identity, identityLoading, identityError],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used within AuthProvider.");
  }

  return context;
}
