export const instant = false;

import { connection } from "next/server";
import { redirect } from "next/navigation";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
  await connection();
  try {
    const backendUrl = process.env.API_BACKEND_URL ?? "http://127.0.0.1:8000";
    const res = await fetch(`${backendUrl}/api/v1/admin/setup/status/`, { cache: "no-store" });
    if (res.ok) {
      const data = (await res.json()) as { setup_required?: boolean };
      if (data.setup_required) {
        redirect("/setup");
      }
    }
  } catch {
    // fall through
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
