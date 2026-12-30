import { BadgeCheck, Building2, LockKeyhole, MapPin, RadioTower } from "lucide-react";

import { BrandMark } from "@/components/brand/brand";
import { LoginForm } from "@/features/auth/login-form";

export function LoginScreen() {
  return (
    <main className="grid min-h-screen bg-white lg:grid-cols-[minmax(0,1.05fr)_minmax(440px,0.95fr)]">
      <section className="relative hidden overflow-hidden bg-brand-950 px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.16]"
          style={{
            backgroundImage:
              "radial-gradient(circle at 20% 20%, white 0.7px, transparent 0.7px), radial-gradient(circle at 80% 70%, white 0.7px, transparent 0.7px)",
            backgroundSize: "22px 22px",
          }}
        />

        <div className="relative flex items-center gap-3">
          <BrandMark className="h-11 w-11 text-brand-300" />
          <div>
            <p className="text-base font-semibold tracking-tight">Swift Salone</p>
            <p className="text-[10px] font-medium uppercase tracking-[0.2em] text-brand-200">
              TINKAX BILTƐK
            </p>
          </div>
        </div>

        <div className="relative max-w-xl">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-medium text-brand-100">
            <RadioTower className="h-3.5 w-3.5" />
            National operations console
          </div>

          <h1 className="text-4xl font-semibold leading-tight tracking-tight">
            Administration and dispatch, in one operational view.
          </h1>
          <p className="mt-4 text-sm leading-relaxed text-brand-100">
            Coordinate national oversight, regional coverage, dispatch and
            governance decisions with a workflow designed for Sierra Leone.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-3">
            {[
              { icon: MapPin, label: "National scope" },
              { icon: RadioTower, label: "Dispatch visibility" },
              { icon: BadgeCheck, label: "Backend-enforced access" },
            ].map(({ icon: Icon, label }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-lg border border-white/10 bg-white/5 px-3 py-2.5"
              >
                <Icon className="h-4 w-4 text-brand-300" />
                <span className="text-[11px] font-medium text-brand-50">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="relative mt-12 rounded-xl border border-white/10 bg-white/[0.04] p-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-brand-700/60">
              <Building2 className="h-5 w-5 text-brand-200" />
            </div>
            <div>
              <p className="text-xs font-semibold text-white">
                Five applications. One authoritative platform.
              </p>
              <p className="mt-1 text-[11px] text-brand-200">
                This portal covers administration and dispatch for the Swift Salone
                platform.
              </p>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2 text-[10px] uppercase tracking-[0.16em] text-brand-300">
            <LockKeyhole className="h-3.5 w-3.5" />
            Django REST API · Supabase Auth
          </div>
        </div>
      </section>

      <section className="flex items-center justify-center px-5 py-10 sm:px-10 lg:px-16">
        <div className="w-full max-w-md">
          <div className="mb-8 lg:hidden">
            <div className="flex items-center gap-3">
              <BrandMark className="h-10 w-10 text-brand-700" />
              <div>
                <p className="text-sm font-semibold text-ink">Swift Salone</p>
                <p className="text-[9px] font-semibold uppercase tracking-[0.2em] text-muted">
                  TINKAX BILTƐK
                </p>
              </div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
              Sign in
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-muted">
              Access the administration and dispatch portal with your staff
              account.
            </p>
          </div>

          <LoginForm />

          <div className="mt-8 rounded-lg border border-line bg-surface-muted p-3.5">
            <p className="text-[11px] leading-relaxed text-muted">
              Cannot sign in? Contact your platform administrator. Account
              activation, role assignment and regional scope are managed by the
              backend.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
