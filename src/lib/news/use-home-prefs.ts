/**
 * Client hook for homepage personalisation (strategy sections 7 and 10).
 *  - Signed-in readers: preferences come from the server (user-scoped, never cached
 *    publicly). If that request is slow or fails, the shared homepage is shown.
 *  - Anonymous visitors: choices are kept on the device (see anon-prefs.ts).
 *  - At sign-in, anonymous choices are merged into the account once, then cleared.
 */
import { useCallback, useEffect, useState } from "react";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { EMPTY_HOME_PREFS, sanitizePrefs, type HomePrefs } from "./home-prefs.ts";
import { clearAnonPrefs, readAnonPrefs, writeAnonPrefs, type KeyValueStore } from "./anon-prefs.ts";
import {
  getHomePrefsFn,
  getReadStoryIdsFn,
  getRecentCategoriesFn,
  resetHomePrefsFn,
  saveHomePrefsFn,
  setStoryFeedbackFn,
  setTopicFeedbackFn,
} from "./home-prefs-function";

/** How long a signed-in reader's preferences may take before the shared page is shown. */
export const PREFS_TIMEOUT_MS = 4000;
const MERGED_FLAG = "ll-home-prefs-merged";

export type HomePrefsState = {
  /** anon: signed out (choices on this device). loading: resolving. ready: loaded. error: shared page only. */
  status: "loading" | "anon" | "ready" | "error";
  prefs: HomePrefs;
  save: (next: HomePrefs) => Promise<boolean>;
  reset: () => Promise<boolean>;
  /** "Not interested" for one story; takes effect immediately. Signed-in readers only. */
  setStoryHidden: (storyId: string, hidden: boolean) => Promise<boolean>;
  /** "More like this" / "Less like this" / clear for one topic. Signed-in readers only. */
  setTopicFeedback: (topic: string, mode: "more" | "less" | "clear") => Promise<boolean>;
  /** Categories from the reader's own recent reading (ranking signal). */
  recentCategories: string[];
  /** True when the choices are kept on this device instead of an account. */
  isAnonymous: boolean;
  /** Story ids the reader has read (their own history). Used to favour unread stories. */
  readStoryIds: string[];
};

function browserStore(kind: "local" | "session"): KeyValueStore | null {
  if (typeof window === "undefined") return null;
  try {
    return kind === "local" ? window.localStorage : window.sessionStorage;
  } catch {
    return null;
  }
}

function consentLevel(): "all" | "essential" | null {
  try {
    const v = window.localStorage.getItem("ll-cookie-consent");
    return v === "all" || v === "essential" ? v : null;
  } catch {
    return null;
  }
}

/** Server replies are untrusted input too: clean them before the page uses them. */
function loadedPrefs(raw: unknown): HomePrefs {
  const clean = sanitizePrefs(raw);
  const r = raw as Record<string, unknown> | null;
  const pick = (k: string) => (Array.isArray(r?.[k]) ? (r?.[k] as unknown[]).filter((x): x is string => typeof x === "string").slice(0, 500) : []);
  return { ...clean, hiddenStories: pick("hiddenStories"), moreLike: pick("moreLike").slice(0, 30), lessLike: pick("lessLike").slice(0, 30) };
}

function withTimeout<T>(p: Promise<T>, ms: number): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const t = setTimeout(() => reject(new Error("timeout")), ms);
    p.then(
      (v) => {
        clearTimeout(t);
        resolve(v);
      },
      (e) => {
        clearTimeout(t);
        reject(e);
      },
    );
  });
}

function union(a: string[], b: string[], max = 60): string[] {
  return [...a, ...b.filter((x) => !a.includes(x))].slice(0, max);
}

export function useHomePrefs(): HomePrefsState {
  const { user, isPending } = useCurrentUserState();
  const userId = user?.id ?? null;
  const [status, setStatus] = useState<HomePrefsState["status"]>("loading");
  const [prefs, setPrefs] = useState<HomePrefs>(EMPTY_HOME_PREFS);
  const [recentCategories, setRecent] = useState<string[]>([]);
  const [readStoryIds, setReadIds] = useState<string[]>([]);

  useEffect(() => {
    if (isPending) return;
    if (!userId) {
      setPrefs(readAnonPrefs(browserStore("local"), browserStore("session")));
      setRecent([]);
      setReadIds([]);
      setStatus("anon");
      return;
    }
    let cancelled = false;
    setStatus("loading");
    withTimeout(getRecentCategoriesFn(), PREFS_TIMEOUT_MS)
      .then((c: any) => {
        if (!cancelled) setRecent(Array.isArray(c) ? c.filter((x: unknown) => typeof x === "string").slice(0, 5) : []);
      })
      .catch(() => {
        if (!cancelled) setRecent([]);
      });
    withTimeout(getReadStoryIdsFn(), PREFS_TIMEOUT_MS)
      .then((ids: any) => {
        if (!cancelled) setReadIds(Array.isArray(ids) ? ids.filter((x: unknown) => typeof x === "string").slice(0, 500) : []);
      })
      .catch(() => {
        if (!cancelled) setReadIds([]);
      });
    withTimeout(getHomePrefsFn(), PREFS_TIMEOUT_MS)
      .then(async (p) => {
        if (cancelled) return;
        let current = loadedPrefs(p);
        // One-time merge: choices made before signing in move into the account.
        const anon = readAnonPrefs(browserStore("local"), browserStore("session"));
        const hasAnon = anon.topics.length + anon.franchises.length + anon.pins.length + anon.hidden.length + anon.locations.length + anon.interests.length + anon.mutedTopics.length > 0;
        const merged = browserStore("session")?.getItem(MERGED_FLAG);
        if (hasAnon && !merged) {
          const next: HomePrefs = {
            ...current,
            topics: union(current.topics, anon.topics).filter((t) => !union(current.mutedTopics, anon.mutedTopics).includes(t)),
            franchises: union(current.franchises, anon.franchises),
            pins: union(current.pins, anon.pins),
            hidden: union(current.hidden, anon.hidden),
            locations: union(current.locations, anon.locations, 3),
            interests: union(current.interests, anon.interests),
            mutedTopics: union(current.mutedTopics, anon.mutedTopics),
            feedBalance: current.feedBalance === "balanced" ? anon.feedBalance : current.feedBalance,
            sectionOrder: current.sectionOrder.length ? current.sectionOrder : anon.sectionOrder,
          };
          try {
            const saved = await withTimeout(saveHomePrefsFn({ data: sanitizePrefs(next) }), PREFS_TIMEOUT_MS);
            current = loadedPrefs(saved);
            clearAnonPrefs(browserStore("local"), browserStore("session"));
            browserStore("session")?.setItem(MERGED_FLAG, "1");
          } catch {
            /* keep the anonymous choices on the device; try again next visit */
          }
        }
        setPrefs(current);
        setStatus("ready");
      })
      .catch(() => {
        if (cancelled) return;
        setPrefs(EMPTY_HOME_PREFS);
        setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [userId, isPending]);

  const save = useCallback(
    async (next: HomePrefs) => {
      if (!userId) {
        const clean = sanitizePrefs(next);
        setPrefs((p) => ({ ...clean, hiddenStories: p.hiddenStories, moreLike: [], lessLike: [] }));
        writeAnonPrefs(clean, consentLevel(), browserStore("local"), browserStore("session"));
        return true;
      }
      try {
        const saved = await withTimeout(saveHomePrefsFn({ data: sanitizePrefs(next) }), PREFS_TIMEOUT_MS);
        setPrefs(loadedPrefs(saved));
        setStatus("ready");
        return true;
      } catch {
        return false;
      }
    },
    [userId],
  );

  const reset = useCallback(async () => {
    if (!userId) {
      clearAnonPrefs(browserStore("local"), browserStore("session"));
      setPrefs({ ...EMPTY_HOME_PREFS });
      return true;
    }
    try {
      await withTimeout(resetHomePrefsFn(), PREFS_TIMEOUT_MS);
      setPrefs({ ...EMPTY_HOME_PREFS });
      setStatus("ready");
      return true;
    } catch {
      return false;
    }
  }, [userId]);

  const setStoryHidden = useCallback(
    async (storyId: string, hidden: boolean) => {
      if (!userId) return false;
      try {
        const saved = await withTimeout(setStoryFeedbackFn({ data: { storyId, hidden } }), PREFS_TIMEOUT_MS);
        setPrefs(loadedPrefs(saved));
        return true;
      } catch {
        return false;
      }
    },
    [userId],
  );

  const setTopicFeedback = useCallback(
    async (topic: string, mode: "more" | "less" | "clear") => {
      if (!userId) return false;
      try {
        const saved = await withTimeout(setTopicFeedbackFn({ data: { topic, mode } }), PREFS_TIMEOUT_MS);
        setPrefs(loadedPrefs(saved));
        return true;
      } catch {
        return false;
      }
    },
    [userId],
  );

  return { status, prefs, save, reset, setStoryHidden, setTopicFeedback, recentCategories, isAnonymous: !userId, readStoryIds };
}
