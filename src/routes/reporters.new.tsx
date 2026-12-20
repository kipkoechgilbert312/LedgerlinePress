import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";
import { PageAd } from "@/components/page-ad";
import { ReporterSubmitForm } from "@/components/reporter-submit-form";

export const Route = createFileRoute("/reporters/new")({
  head: () => ({
    meta: [
      { title: "Submit community update · LedgerlinePress" },
      { name: "description", content: "Submit local news, photos and verified community updates." },
    ],
  }),
  component: NewReporterPage,
});

function NewReporterPage() {
  const { user, isPending } = useCurrentUserState();
  const nav = useNavigate();

  return (
    <SiteFrame>
      <div className="mx-auto max-w-xl px-4 py-8">
        <PageAd pageKey="reporters_new" className="mb-4" />

        <Link to="/reporters/dashboard" className="text-xs text-claret hover:underline">
          ← Back to reporter dashboard
        </Link>

        {isPending ? (
          <p className="mt-8 text-sm text-mute">Checking your session…</p>
        ) : !user ? (
          <div className="mt-8 space-y-4">
            <h1 className="font-serif text-2xl text-claret">Sign in to submit</h1>
            <p className="text-sm text-mute">
              Community reports require a community reporter account so we can verify contributors and pay approved work.
            </p>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/login/reporter"
                search={{ redirect: "/reporters/dashboard" } as any}
                className={btnClass + " bg-claret text-white"}
              >
                Sign in
              </Link>

              <Link to="/register/reporter" className={btnClass}>
                Register as community reporter
              </Link>
            </div>
          </div>
        ) : (
          <ReporterSubmitForm
            onSubmitted={() => void nav({ to: "/reporters/dashboard" })}
          />
        )}
      </div>
    </SiteFrame>
  );
}
