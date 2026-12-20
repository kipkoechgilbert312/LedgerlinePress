import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  claimReaderEarnFn,
  readerEarnSettingsPublicFn,
} from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";

/**
 * Shows "Reader Rewards" under an article when admin has enabled it.
 * Awards once per article after min dwell time for signed-in verified users.
 */
export function EarnByReading({ articleId }: { articleId: string }) {
  const { user } = useCurrentUserState();
  const [cfg, setCfg] = useState<{
    enabled: boolean;
    showEarnBadge: boolean;
    readEnabled: boolean;
    rateReadCents: number;
    minReadSeconds: number;
    currency: string;
  } | null>(null);
  const [status, setStatus] = useState("");
  const [earned, setEarned] = useState(false);
  const sent = useRef(false);

  useEffect(() => {
    void readerEarnSettingsPublicFn()
      .then((s) => setCfg(s as any))
      .catch(() => setCfg(null));
  }, []);

  useEffect(() => {
    if (!cfg?.enabled || !cfg.readEnabled || !cfg.showEarnBadge || !user?.id || earned) return;
    const start = Date.now();
    const minSec = cfg.minReadSeconds || 20;
    const timer = window.setInterval(() => {
      const dwell = Math.floor((Date.now() - start) / 1000);
      if (dwell < minSec || sent.current) return;
      sent.current = true;
      window.clearInterval(timer);
      void claimReaderEarnFn({
        data: { articleId, kind: "read", dwellSeconds: dwell },
      }).then((res) => {
        if (res.ok) {
          setEarned(true);
          setStatus(`You earned ${(res.amountCents || 0) / 100} ${cfg.currency}.`);
        } else {
          setStatus(res.message || "");
        }
      });
    }, 2000);
    return () => window.clearInterval(timer);
  }, [cfg, user?.id, articleId, earned]);

  if (!cfg?.enabled || !cfg.showEarnBadge || !cfg.readEnabled) return null;

  return (
    <div className="my-6 rounded-lg border border-claret/30 bg-claret/5 px-4 py-3 text-sm">
      <p className="font-semibold text-claret">Reader Rewards</p>
      <p className="mt-1 text-mute">
        {user?.id
          ? `Read this article for at least ${cfg.minReadSeconds}s to earn ${(cfg.rateReadCents / 100).toFixed(2)} ${cfg.currency}. One reward per article.`
          : "Sign in and verify your account to earn while you read."}
      </p>
      {status ? <p className="mt-1 text-green-800">{status}</p> : null}
      <p className="mt-2">
        <Link to="/earn" className="font-medium text-claret underline underline-offset-2">
          Open earn dashboard
        </Link>
      </p>
    </div>
  );
}

/** Call after share / like / react to award the reader (once per article). */
export async function tryClaimReaderAction(
  articleId: string,
  kind: "share" | "like" | "react",
): Promise<string> {
  try {
    const res = await claimReaderEarnFn({ data: { articleId, kind } });
    if (res.ok) return res.message || "Earned.";
    return "";
  } catch {
    return "";
  }
}
