import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { btnClass, btnLine } from "@/components/ui";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { communityFollowFn, myFollowsFn } from "@/lib/news/community-directory-function";

/** Follow or unfollow a community, and choose whether its new updates notify you. Signed-in members only. */
export function FollowButton({ communityId }: { communityId: string }) {
  const { user } = useCurrentUserState();
  const [state, setState] = useState<{ following: boolean; notify: boolean } | null>(null);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");

  useEffect(() => {
    if (!user) return;
    void myFollowsFn()
      .then((list: any[]) => {
        const f = list.find((c) => c.id === communityId);
        setState({ following: !!f, notify: f ? f.notify !== false : true });
      })
      .catch(() => setState({ following: false, notify: true }));
  }, [user?.id, communityId]);

  if (!user) {
    return (
      <p className="text-sm text-slate-500">
        <Link to="/login" className="font-semibold text-[#176BFF] underline">Sign in</Link> to follow this community.
      </p>
    );
  }
  if (!state) return null;

  async function act(action: "follow" | "unfollow" | "notify", notify?: boolean) {
    setBusy(true);
    setErr("");
    try {
      const r: any = await communityFollowFn({ data: { communityId, action, notify } });
      setState({ following: !!r.following, notify: r.notify !== false });
    } catch (e: any) {
      setErr(e?.message || "Could not update your follow. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-3">
      {state.following ? (
        <>
          <button type="button" disabled={busy} className={btnLine} onClick={() => act("unfollow")}>Following</button>
          <label className="flex items-center gap-2 text-sm text-ink">
            <input type="checkbox" disabled={busy} checked={state.notify} onChange={(e) => act("notify", e.target.checked)} />
            Notify me of new updates
          </label>
        </>
      ) : (
        <button type="button" disabled={busy} className={btnClass} onClick={() => act("follow", true)}>Follow</button>
      )}
      {err ? <p role="alert" className="text-sm text-red-700">{err}</p> : null}
    </div>
  );
}
