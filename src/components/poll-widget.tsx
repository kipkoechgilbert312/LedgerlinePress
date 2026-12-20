import { useEffect, useState } from "react";
import { publicPollsFn, votePollFn } from "@/lib/news/engagement-extra";
import { btnClass, btnLine } from "@/components/ui";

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

export function PollWidget() {
  const [polls, setPolls] = useState<any[]>([]);
  const [busy, setBusy] = useState("");

  async function reload() {
    const list = await publicPollsFn();
    setPolls(list.slice(0, 2));
  }

  useEffect(() => {
    void reload().catch(() => setPolls([]));
  }, []);

  if (!polls.length) return null;

  return (
    <div className="space-y-4 border-y border-line bg-card/50 px-3 py-4">
      {polls.map((poll) => (
        <div key={poll.id} className="rounded-lg border border-line bg-paper p-3">
          <p className="text-xs font-bold uppercase tracking-wider text-claret">Poll</p>
          <p className="mt-1 font-serif text-lg font-semibold">{poll.question}</p>
          <ul className="mt-3 space-y-2">
            {poll.options.map((opt: any) => (
              <li key={opt.id}>
                <button
                  type="button"
                  disabled={busy === poll.id}
                  className={btnLine + " w-full justify-between text-left"}
                  onClick={() => {
                    setBusy(poll.id);
                    void votePollFn({
                      data: { pollId: poll.id, optionId: opt.id, voterKey: voterKey() },
                    })
                      .then((updated) => {
                        if (updated) {
                          setPolls((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
                        } else void reload();
                      })
                      .catch(() => undefined)
                      .finally(() => setBusy(""));
                  }}
                >
                  <span>{opt.label}</span>
                  <span className="text-mute text-xs">
                    {opt.pct}% · {opt.votes}
                  </span>
                </button>
                <div className="mt-1 h-1.5 overflow-hidden rounded bg-line">
                  <div className="h-full bg-claret/80 transition-all" style={{ width: `${opt.pct}%` }} />
                </div>
              </li>
            ))}
          </ul>
          <p className="mt-2 text-xs text-mute">{poll.totalVotes} vote{poll.totalVotes === 1 ? "" : "s"}</p>
        </div>
      ))}
    </div>
  );
}
