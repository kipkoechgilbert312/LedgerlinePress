import { useEffect, useState } from "react";
import { communityBookmarkStateFn, toggleCommunityBookmarkFn } from "@/lib/news/community-bookmarks-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

/** Save or unsave a community update. Signed-in members only. */
export function CommunityBookmarkButton({ postId }: { postId: string }) {
  const { user } = useCurrentUserState();
  const [saved, setSaved] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!user) return;
    void communityBookmarkStateFn({ data: { postId } })
      .then((r: any) => setSaved(Boolean(r?.bookmarked)))
      .catch(() => setSaved(false));
  }, [user?.id, postId]);

  if (!user || saved === null) return null;

  async function toggle() {
    setBusy(true);
    try {
      const r: any = await toggleCommunityBookmarkFn({ data: { postId } });
      setSaved(Boolean(r?.bookmarked));
    } finally {
      setBusy(false);
    }
  }

  return (
    <button type="button" aria-pressed={saved} disabled={busy} onClick={toggle}
      className="rounded border border-slate-300 px-3 py-1.5 text-sm font-semibold text-[#07152D] disabled:opacity-60">
      {saved ? "Saved ✓" : "Save update"}
    </button>
  );
}
