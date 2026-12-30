import type { Metadata } from "next";

import { LoginScreen } from "@/features/auth/login-screen";

export const metadata: Metadata = {
  title: "Sign in — Swift Salone Administration",
  description: "Sign in to the Swift Salone administration and dispatch portal.",
};

export default function LoginPage() {
  return <LoginScreen />;
}
