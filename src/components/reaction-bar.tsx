import { useEffect, useState } from "react";
import { REACTION_TYPES, reactionCountsFn, toggleReactionFn } from "@/lib/news/engagement-extra";
import { tryClaimReaderAction } from "@/components/earn-by-reading";

const LABELS: Record<string, string> = {
  like: "👍",
  love: "❤️",
  wow: "😮",
  sad: "😢",
  angry: "😠",
  fire: "🔥",
};

function voterKey() {
  if (typeof window === "undefined") return "ssr";
  try {
    let k = localStorage.getItem("ll-voter");
    if (!k) {
      k = crypto.randomUUID();
      localStorage.setItem("ll-voter", k);
    }
    return k;
  } catch {
    return "anon";
  }
}

export function ReactionBar({ articleId }: { articleId: string }) {
  const [counts, setCounts] = useState<Record<string, number>>({});
  const [mine, setMine] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState("");

  useEffect(() => {
    void reactionCountsFn({ data: { articleId } })
      .then((c) => setCounts(c || {}))
      .catch(() => setCounts({}));
    try {
      const saved = localStorage.getItem(`ll-react-${articleId}`);
      if (saved) setMine(saved);
    } catch { /* */ }
  }, [articleId]);

  function onReact(r: string) {
    if (busy) return;
    setBusy(true);
    setNote("");
    // Optimistic UI
    const prevCounts = { ...counts };
    const prevMine = mine;
    setCounts((c) => {
      const next = { ...c };
      if (prevMine && next[prevMine]) next[prevMine] = Math.max(0, (next[prevMine] || 0) - 1);
      if (prevMine !== r) next[r] = (next[r] || 0) + 1;
      else next[r] = Math.max(0, (next[r] || 0) - 1);
      return next;
    });
    const nextMine = prevMine === r ? null : r;
    setMine(nextMine);
    try {
      if (nextMine) localStorage.setItem(`ll-react-${articleId}`, nextMine);
      else localStorage.removeItem(`ll-react-${articleId}`);
    } catch { /* */ }

    void toggleReactionFn({
      data: { articleId, reaction: r, voterKey: voterKey() },
    })
      .then((serverCounts) => {
        if (serverCounts && typeof serverCounts === "object") setCounts(serverCounts);
        void tryClaimReaderAction(articleId, "react");
      })
      .catch(() => {
        // Keep optimistic state; show soft note
        setNote("Saved on this device. Sign in to sync across devices.");
      })
      .finally(() => setBusy(false));
  }

  return (
    <div className="space-y-2">
      <div className="flex flex-wrap gap-2" role="group" aria-label="Reactions">
        {REACTION_TYPES.map((r) => (
          <button
            key={r}
            type="button"
            disabled={busy}
            aria-pressed={mine === r}
            className={
              "inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-sm transition " +
              (mine === r
                ? "border-claret bg-claret/10 text-claret"
                : "border-line bg-card hover:border-claret")
            }
            onClick={() => onReact(r)}
          >
            <span aria-hidden>{LABELS[r]}</span>
            <span className="text-xs text-mute">{counts[r] || 0}</span>
          </button>
        ))}
      </div>
      {note ? <p className="text-[11px] text-mute">{note}</p> : null}
    </div>
  );
}
