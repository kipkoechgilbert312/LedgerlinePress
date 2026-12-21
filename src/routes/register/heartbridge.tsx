import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/heartbridge")({
  head: () => ({
    meta: [
      { title: "Join HeartBridge · LedgerlinePress" },
      { name: "robots", content: "noindex" },
      {
        name: "description",
        content: "Create a HeartBridge account for Advice Corner, introductions and member dashboard access.",
      },
    ],
  }),
  component: Page,
});

function Page() {
  return (
    <SiteFrame>
      <div className="mx-auto max-w-lg px-4 py-10">
        <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-rose-700">HeartBridge</p>
        <h1 className="mt-2 text-center font-serif text-3xl text-slate-900">Create your account</h1>
        <p className="mt-2 text-center text-sm text-slate-600">
          Dedicated HeartBridge registration — separate from author, employer and other site accounts.
        </p>
        <div className="mt-6">
          <RoleRegisterPanel kind="heartbridge" />
        </div>
      </div>
    </SiteFrame>
  );
}
