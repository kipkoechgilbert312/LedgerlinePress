import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { SiteFrame } from "@/components/site-frame";
import { EmployerRegisterPanel } from "@/components/employer-register-panel";

export const Route = createFileRoute("/register/employer")({
  head: () => ({
    meta: [
      { title: "Employer registration · CareerBridge · LedgerlinePress" },
      {
        name: "description",
        content:
          "Create a dedicated employer account to post jobs and manage applicants. Separate from author and subscriber accounts.",
      },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: Page,
});

function Page() {
  const [enabled, setEnabled] = useState<boolean | null>(null);

  useEffect(() => {
    void (async () => {
      try {
        // Prefer feature registry; fall back to open if unavailable
        const { adminListFeatureRegistryFn } = await import(
          "@/lib/news/phase2-completion-function"
        ).catch(() => ({ adminListFeatureRegistryFn: null as any }));
        if (adminListFeatureRegistryFn) {
          // Public-safe: try a lightweight home/settings path first
        }
      } catch {
        /* */
      }
      try {
        const mod = await import("@/lib/news/api-functions");
        const home = await (mod as any).getHomeFn?.() || await (mod as any).getHome?.();
        const features = (home as any)?.chrome?.features || (home as any)?.features || [];
        const row = Array.isArray(features)
          ? features.find((f: any) => f.key === "employer_registration" || f.key === "employer_reg")
          : null;
        if (row && row.enabled === false) {
          setEnabled(false);
          return;
        }
        // site setting
        if ((home as any)?.chrome?.employerRegistrationEnabled === false) {
          setEnabled(false);
          return;
        }
      } catch {
        /* open by default */
      }
      setEnabled(true);
    })();
  }, []);

  if (enabled === null) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center text-sm text-slate-500">
          Checking registration…
        </div>
      </SiteFrame>
    );
  }

  if (!enabled) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <p className="text-xs font-bold uppercase tracking-widest text-teal-700">CareerBridge</p>
          <h1 className="mt-2 font-serif text-2xl text-slate-900">Employer registration closed</h1>
          <p className="mt-3 text-sm text-slate-600">
            Public employer registration is currently disabled by LedgerlinePress. Contact support
            or sign in if you already have an employer account.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link
              to="/login/employer"
              className="inline-flex h-11 items-center rounded-lg bg-teal-700 px-4 text-sm font-semibold text-white"
            >
              Employer sign in
            </Link>
            <Link
              to="/"
              className="inline-flex h-11 items-center rounded-lg border border-slate-200 px-4 text-sm font-semibold"
            >
              Back to home
            </Link>
          </div>
        </div>
      </SiteFrame>
    );
  }

  return (
    <SiteFrame>
      <div className="border-b border-teal-100 bg-gradient-to-b from-teal-50/80 to-white">
        <div className="mx-auto max-w-5xl px-4 py-8">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-teal-700">CareerBridge</p>
          <h1 className="mt-2 font-serif text-3xl text-slate-900 sm:text-4xl">Employer registration</h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600">
            This form is only for hiring companies. Authors, reporters, and subscribers must use their own
            registration pages. After you register you will be taken to the employer sign-in form so you
            can open your hiring dashboard.
          </p>
          <p className="mt-3 text-sm text-slate-500">
            Already registered?{" "}
            <Link to="/login/employer" className="font-semibold text-teal-800 underline">
              Employer sign in
            </Link>
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8 pb-16">
        <EmployerRegisterPanel />
      </div>
    </SiteFrame>
  );
}
