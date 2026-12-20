import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { RoleRegisterPanel } from "@/components/role-register-panel";

export const Route = createFileRoute("/register/entertainment")({
  head: () => ({
    meta: [
      { title: "Join Entertainment · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: function Page() {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-lg px-4 py-10">
          <p className="text-center text-xs font-semibold uppercase tracking-[0.2em] text-fuchsia-700">Ledgerline Entertainment</p>
          <h1 className="mt-2 text-center font-serif text-3xl">Creator account</h1>
          <p className="mt-2 text-center text-sm text-mute">
            Independent from Author and other services. Same email allowed.
          </p>
          <div className="mt-6">
            <RoleRegisterPanel kind={"entertainment" as any} />
          </div>
        </div>
      </SiteFrame>
    );
  },
});
