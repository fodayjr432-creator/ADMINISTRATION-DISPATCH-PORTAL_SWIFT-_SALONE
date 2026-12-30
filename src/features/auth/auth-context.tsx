"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";

import type { Session, User } from "@supabase/supabase-js";

import { getSupabaseBrowserClient } from "@/lib/supabase/client";

type AuthContextValue = {
  session: Session | null;
  user: User | null;
  loading: boolean;
  error: string | null;
  signOut: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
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
    }
  };

  const value = useMemo(
    () => ({ session, user, loading, error, signOut }),
    [session, user, loading, error],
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
