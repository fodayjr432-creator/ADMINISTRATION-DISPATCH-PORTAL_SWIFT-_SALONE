import { redirect } from "next/navigation";

import { getSupabaseServerClient } from "@/lib/supabase/server";

export default async function HomePage() {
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
