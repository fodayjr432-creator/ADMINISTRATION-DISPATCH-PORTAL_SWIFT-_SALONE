import type { Metadata } from "next";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";

import { SetupScreen } from "@/features/auth/setup-screen";
import { classifySetupStatus, type SetupStatus } from "@/lib/setup";

export const metadata: Metadata = {
  title: "Create Super Administrator — Swift Salone Administration",
};

export const instant = false;

export default async function SetupPage() {
  await connection();
  const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";

  let response: Response;
  try {
    response = await fetch(
      `${backendUrl}/api/v1/admin/setup/status/`,
      { cache: "no-store" },
    );
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Setup status unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            The backend could not verify initialization status. Setup has not been enabled or
            completed by this page.
          </p>
          <Link
            href="/setup"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-medium"
          >
            Retry setup status
          </Link>
        </div>
      </main>
    );
  }

  if (!response.ok) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Setup status unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            The backend did not return a usable setup status. Setup has not been enabled or
            completed by this page.
          </p>
          <Link
            href="/setup"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-medium"
          >
            Retry setup status
          </Link>
        </div>
      </main>
    );
  }

  let status: SetupStatus;
  try {
    status = (await response.json()) as SetupStatus;
  } catch {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Setup status unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            The backend returned an invalid setup status response.
          </p>
          <Link
            href="/setup"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-medium"
          >
            Retry setup status
          </Link>
        </div>
      </main>
    );
  }

  const action = classifySetupStatus(status);

  if (action === "completed") {
    redirect("/login");
  }

  if (action === "manual_review") {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Manual review required</h1>
          <p className="mt-3 text-sm text-muted">
            Initial administrator setup is inconsistent or not safely available for another
            automatic attempt. Contact the platform operator.
          </p>
        </div>
      </main>
    );
  }

  if (action === "in_progress") {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Setup is in progress</h1>
          <p className="mt-3 text-sm text-muted">
            An initial administrator provisioning attempt is already active. Wait for it to finish
            and refresh this page.
          </p>
        </div>
      </main>
    );
  }

  if (action !== "ready") {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Setup status unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            The backend did not provide a safe setup state. No setup attempt will be accepted
            by this page.
          </p>
        </div>
      </main>
    );
  }

  return <SetupScreen />;
}
