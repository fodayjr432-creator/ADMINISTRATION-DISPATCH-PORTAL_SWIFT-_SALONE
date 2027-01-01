export const instant = false;

import { connection } from "next/server";
import { redirect } from "next/navigation";
import Link from "next/link";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  await connection();
  let setupRequired = false;
  let setupStatusUnavailable = false;
  try {
    const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";
    const res = await fetch(`${backendUrl}/api/v1/admin/setup/status/`, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { setup_required?: boolean };
      setupRequired = Boolean(data.setup_required);
    } else {
      setupStatusUnavailable = true;
    }
  } catch {
    setupStatusUnavailable = true;
  }

  if (setupRequired) {
    redirect("/setup");
  }

  if (setupStatusUnavailable) {
    return (
      <main className="flex min-h-screen items-center justify-center p-8">
        <div className="max-w-md text-center">
          <h1 className="text-2xl font-semibold">Backend status unavailable</h1>
          <p className="mt-3 text-sm text-muted">
            Swift Salone could not verify initialization status. Authentication has not been
            inferred from this failure.
          </p>
          <Link
            href="/"
            className="mt-5 inline-flex h-10 items-center justify-center rounded-md border border-line bg-white px-4 text-sm font-medium"
          >
            Retry status check
          </Link>
        </div>
      </main>
    );
  }

  try {
    const supabase = await getSupabaseServerClient();
    const {
      data: { session },
    } = await supabase.auth.getSession();

    redirect(session ? "/dashboard" : "/login");
  } catch {
    redirect("/login");
  }
}
