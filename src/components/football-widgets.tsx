/**
 * Live scores + favorite teams — data from admin-configured API only.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { liveScoresFn } from "@/lib/news/api-functions";

export type LiveMatch = {
  id: string;
  home: string;
  away: string;
  homeScore: number | null;
  awayScore: number | null;
  minute: string;
  status: string;
  league?: string;
};

export type FavTeam = { id: string; name: string; short: string };

const FAV_KEY = "ledgerline.favTeams";

export function useFavoriteTeams() {
  const [favs, setFavs] = useState<string[]>([]);
  useEffect(() => {
    try {
      const raw = localStorage.getItem(FAV_KEY);
      if (raw) setFavs(JSON.parse(raw));
    } catch { /* */ }
  }, []);
  function toggle(id: string) {
    setFavs((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem(FAV_KEY, JSON.stringify(next));
      } catch { /* */ }
      return next;
    });
  }
  return { favs, toggle };
}

/** Matches involving the reader's followed teams or leagues, or the full list when none match. */
export function pickFollowedMatches(matches: LiveMatch[], teams: string[]): LiveMatch[] {
  if (!teams.length) return matches;
  const wanted = teams.map((t) => t.toLowerCase());
  const hit = matches.filter((m) => {
    const hay = `${m.home} ${m.away} ${m.league ?? ""}`.toLowerCase();
    return wanted.some((w) => hay.includes(w));
  });
  return hit.length ? hit : matches;
}

export function LiveScoresStrip({ teams = [] }: { teams?: string[] } = {}) {
  const [matches, setMatches] = useState<LiveMatch[]>([]);
  const [error, setError] = useState("");
  const [configured, setConfigured] = useState(true);
  const [show, setShow] = useState(true);

  useEffect(() => {
    void (async () => {
      try {
        const res = await liveScoresFn();
        // Guard: server may return undefined/null when football is not configured
        if (!res || typeof res !== "object") {
          setShow(false);
          setConfigured(false);
          setMatches([]);
          setError("");
          return;
        }
        setShow(res.showOnHome !== false && res.enabled !== false);
        setConfigured(Boolean(res.configured));
        setMatches(Array.isArray(res.matches) ? res.matches : []);
        setError(res.error || "");
      } catch (e) {
        setShow(false);
        setConfigured(false);
        setError("");
        setMatches([]);
      }
    })();
    const t = setInterval(() => {
      void liveScoresFn()
        .then((res) => {
          if (!res || typeof res !== "object") return;
          if (res.matches?.length) setMatches(res.matches);
          if (res.error) setError(String(res.error));
        })
        .catch(() => {});
    }, 60000);
    return () => clearInterval(t);
  }, []);

  // Hide entirely when disabled or not configured — never show error UI on homepage
  if (!show) return null;

  if (!configured || (!matches.length && error)) {
    return null;
  }

  // No matches: stay silent on the homepage (do not show empty/error chrome)
  if (!matches.length) {
    return null;
  }

  return (
    <section className="border-b border-line bg-card">
      <div className="flex items-center justify-between px-3 pt-2">
        <Link to="/football" className="text-sm font-bold text-ink">
          Live scores ›
        </Link>
        <Link to="/football" className="text-xs font-semibold text-claret">
          Full table
        </Link>
      </div>
      <div className="flex gap-2 overflow-x-auto px-3 py-2">
        {pickFollowedMatches(matches, teams).map((m) => (
          <div
            key={m.id}
            className="min-w-[148px] shrink-0 rounded-xl border border-line bg-paper px-3 py-2 text-xs"
          >
            <p className="mb-1 flex items-center justify-between text-[10px] text-mute">
              <span>{m.league || "Match"}</span>
              <span className={m.status === "live" || m.status === "ht" ? "font-bold text-claret" : ""}>
                {m.minute || m.status}
              </span>
            </p>
            <p className="flex justify-between font-semibold">
              <span className="truncate pr-2">{m.home}</span>
              <span className="tabular-nums">{m.homeScore ?? "-"}</span>
            </p>
            <p className="mt-0.5 flex justify-between font-semibold">
              <span className="truncate pr-2">{m.away}</span>
              <span className="tabular-nums">{m.awayScore ?? "-"}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function TeamFavoritesStrip() {
  const { favs, toggle } = useFavoriteTeams();
  const [teams, setTeams] = useState<FavTeam[]>([]);

  useEffect(() => {
    void (async () => {
      try {
        const res = await liveScoresFn();
        setTeams(Array.isArray(res.teams) ? res.teams : []);
      } catch {
        setTeams([]);
      }
    })();
  }, []);

  if (!teams.length) return null;

  return (
    <section className="border-b border-line bg-gradient-to-r from-paper to-card px-3 py-3">
      <p className="text-sm font-bold">Follow teams</p>
      <p className="text-xs text-mute">Save favourites on this device for quick access.</p>
      <div className="mt-2 flex gap-2 overflow-x-auto pb-1">
        {teams.map((t) => {
          const on = favs.includes(t.id);
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => toggle(t.id)}
              className="flex min-w-[76px] shrink-0 flex-col items-center rounded-xl border border-line bg-paper px-2 py-2"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-paper">
                {(t.short || t.name || "?").slice(0, 3).toUpperCase()}
              </span>
              <span className="mt-1 max-w-[70px] truncate text-[11px] font-semibold">{t.name}</span>
              <span
                className={
                  "mt-1 rounded-full px-2 py-0.5 text-[10px] font-bold " +
                  (on ? "bg-claret text-paper" : "bg-line text-ink")
                }
              >
                {on ? "Following" : "Follow"}
              </span>
            </button>
          );
        })}
      </div>
    </section>
  );
}
