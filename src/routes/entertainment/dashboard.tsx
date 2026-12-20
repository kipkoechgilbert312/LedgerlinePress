/**
 * Entertainment Creator Studio — full workspace (sidebar layout).
 */
import { createFileRoute } from "@tanstack/react-router";
import { SessionLoading } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { AuthModalTrigger } from "@/components/auth-modal";
import { btnClass } from "@/components/ui";
import { EntertainmentCreatorStudio } from "@/components/entertainment-creator-studio";

export const Route = createFileRoute("/entertainment/dashboard")({
  head: () => ({
    meta: [
      { title: "Creator Studio · Entertainment · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: DashPage,
});

function DashPage() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <SessionLoading label="Opening Creator Studio…" />;
  if (!user) {
    return (
      <div className="flex min-h-[100dvh] items-center justify-center bg-[#f5f8fa] px-4">
        <div className="max-w-md rounded-2xl border border-[#eff2f5] bg-white p-8 text-center shadow-sm">
          <p className="text-xs font-bold uppercase tracking-wider text-[#7f1733]">Entertainment</p>
          <h1 className="mt-2 text-2xl font-semibold text-[#181c32]">Creator Studio</h1>
          <p className="mt-2 text-sm text-[#7e8299]">
            Sign in with your Entertainment account to upload memes, track performance and manage earnings.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <AuthModalTrigger mode="login" kind={"entertainment" as any} className={btnClass + " bg-[#7f1733] text-white"}>
              Sign in
            </AuthModalTrigger>
            <AuthModalTrigger mode="register" kind={"entertainment" as any} className={btnClass + " border border-[#eff2f5]"}>
              Register
            </AuthModalTrigger>
          </div>
        </div>
      </div>
    );
  }
  const name =
    (user as any).name ||
    (user as any).displayName ||
    (user as any).email?.split?.("@")?.[0] ||
    "Creator";
  return <EntertainmentCreatorStudio userName={name} />;
}
