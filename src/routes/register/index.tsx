import { createFileRoute } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { CreateAccountPanel } from "@/components/create-account-panel";

export const Route = createFileRoute("/register/")({
  head: () => ({
    meta: [
      { title: "Create your account · LedgerlinePress" },
      {
        name: "description",
        content:
          "Join LedgerlinePress to access news, opportunities and community services. Choose Reader, Author, Community Reporter, Hope, or Heartbridge.",
      },
    ],
  }),
  component: RegisterPage,
});

function RegisterPage() {
  return (
    <SiteFrame>
      <div className="border-b border-slate-100 bg-gradient-to-b from-slate-50 to-white">
        <div className="mx-auto max-w-5xl px-4 py-8 text-center sm:py-10">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-500">LedgerlinePress</p>
          <h1 className="mt-2 font-serif text-3xl text-slate-900 sm:text-4xl">
            Create your LedgerlinePress account
          </h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-slate-600">
            Join LedgerlinePress to access news, opportunities and community services.
          </p>
        </div>
      </div>
      <div className="mx-auto max-w-5xl px-4 py-8 pb-16">
        <CreateAccountPanel />
      </div>
    </SiteFrame>
  );
}
