import type { Metadata } from "next";

import { SetupScreen } from "@/features/auth/setup-screen";

export const metadata: Metadata = {
  title: "Create Super Administrator — Swift Salone Administration",
};

export default function SetupPage() {
  return <SetupScreen />;
}
