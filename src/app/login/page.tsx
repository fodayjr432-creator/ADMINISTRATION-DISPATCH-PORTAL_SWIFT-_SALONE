import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { connection } from "next/server";

import { LoginScreen } from "@/features/auth/login-screen";

export const metadata: Metadata = {
  title: "Sign in — Swift Salone Administration",
  description: "Sign in to the Swift Salone administration and dispatch portal.",
};

export const instant = false;

export default async function LoginPage() {
  await connection();
  let setupRequired = false;

  try {
    const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";
    const response = await fetch(
      `${backendUrl}/api/v1/admin/setup/status/`,
      { cache: "no-store" },
    );
    if (response.ok) {
      const status = (await response.json()) as {
        setup_required?: boolean;
      };
      setupRequired = Boolean(status.setup_required);
    }
  } catch {
    // Login remains available when setup status is unavailable.
  }

  if (setupRequired) {
    redirect("/setup");
  }

  return <LoginScreen />;
}
