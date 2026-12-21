/**
 * HeartBridge hub — entry to Advice Corner, partners, dashboard.
 */
import { AuthModalTrigger } from "@/components/auth-modal";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { btnClass, btnLine } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

export const Route = createFileRoute("/heartbridge/home")({
  head: () => ({
    meta: [
      { title: "HeartBridge · LedgerlinePress" },
      {
        name: "description",
        content: "Relationship advice, reconciliation guidance and respectful connections on HeartBridge.",
      },
    ],
  }),
  component: HeartBridgeHome,
});

function HeartBridgeHome() {
  const { user } = useCurrentUserState();
  return (
    <SiteFrame>
      <div className="min-h-[70vh] bg-[#faf7f5]">
        <section className="border-b border-rose-100 bg-gradient-to-br from-[#2a1218] via-[#3d1a24] to-[#1a0f14] text-white">
          <div className="mx-auto max-w-4xl px-4 py-14 text-center">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-rose-200">LedgerlinePress</p>
            <h1 className="mt-3 font-serif text-4xl font-semibold sm:text-5xl">HeartBridge</h1>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed text-rose-50/85 sm:text-base">
              Seek advice, share experiences, explore reconciliation with care, and meet people who value respect and
              growth.
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link to="/heartbridge" className="rounded-full bg-rose-500 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-rose-400">
                Open Advice Corner
              </Link>
              <Link to="/heartbridge/partners" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10">
                Find a partner
              </Link>
              {user ? (
                <Link to="/heartbridge/dashboard" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10">
                  My dashboard
                </Link>
              ) : (
                <>
                  <Link to="/register/heartbridge" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10">
                    Register
                  </Link>
                  <Link to="/login/heartbridge" className="rounded-full border border-white/30 px-5 py-2.5 text-sm font-semibold text-white no-underline hover:bg-white/10">
                    Sign in
                  </Link>
                </>
              )}
            </div>
          </div>
        </section>

        <div className="mx-auto grid max-w-4xl gap-4 px-4 py-10 sm:grid-cols-3">
          <Link to="/heartbridge" className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Advice</p>
            <h2 className="mt-1 font-serif text-xl text-slate-900">Advice Corner</h2>
            <p className="mt-2 text-sm text-slate-600">Questions, stories and community guidance.</p>
          </Link>
          <Link to="/heartbridge/partners" className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Connect</p>
            <h2 className="mt-1 font-serif text-xl text-slate-900">Find a partner</h2>
            <p className="mt-2 text-sm text-slate-600">Verified members seeking meaningful connection.</p>
          </Link>
          <Link to="/heartbridge/new" className="rounded-2xl border border-rose-100 bg-white p-5 shadow-sm no-underline transition hover:border-rose-200">
            <p className="text-xs font-semibold uppercase tracking-wide text-rose-700">Share</p>
            <h2 className="mt-1 font-serif text-xl text-slate-900">Post a story</h2>
            <p className="mt-2 text-sm text-slate-600">Seek advice or share a respectful experience.</p>
          </Link>
        </div>
      </div>
    </SiteFrame>
  );
}
