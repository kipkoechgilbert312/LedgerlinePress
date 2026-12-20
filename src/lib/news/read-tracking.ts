/**
 * Read tracking rules. Pure: no database, no framework.
 * All time comes from the server clock; the client only reports what is visible,
 * focused and how far it has scrolled.
 */

export const HEARTBEAT_SECONDS = 15;
export const MAX_CREDIT_PER_BEAT = 20; // a single gap can never credit more than this
export const MIN_BEAT_GAP_MS = 4000; // beats faster than this are flagged as automated
export const MAX_BEATS_PER_SESSION = 400; // about 100 minutes at the normal rate
export const COMPLETION_SCROLL_PCT = 90;
export const MIN_COMPLETION_SECONDS = 30;
export const MAX_SESSIONS_PER_VISITOR_ARTICLE_DAY = 5;
export const MAX_SESSIONS_PER_IP_10_MIN = 30;

export type SessionState = {
  activeSeconds: number;
  maxScrollPct: number;
  heartbeats: number;
  lastSeenMs: number;
  qualified: boolean;
  completed: boolean;
  flagged: string;
};

export type Beat = { nowMs: number; visible: boolean; focused: boolean; scrollPct: number };

export function initialState(nowMs: number, flagged = ""): SessionState {
  return { activeSeconds: 0, maxScrollPct: 0, heartbeats: 0, lastSeenMs: nowMs, qualified: false, completed: false, flagged };
}

/** Applies one heartbeat. Credits only visible, focused time, capped per beat. */
export function applyBeat(
  prev: SessionState,
  beat: Beat,
  opts: { minQualifySeconds: number },
): { state: SessionState; notes: string[] } {
  const notes: string[] = [];
  let flagged = prev.flagged;
  const scroll = Math.min(100, Math.max(0, Math.round(Number(beat.scrollPct) || 0)));
  const heartbeats = prev.heartbeats + 1;
  let credit = 0;

  if (beat.nowMs < prev.lastSeenMs - 1000) {
    notes.push("clock_regression");
  } else {
    const gap = Math.max(0, beat.nowMs - prev.lastSeenMs);
    if (prev.heartbeats > 0 && gap < MIN_BEAT_GAP_MS) {
      notes.push("too_fast");
      if (!flagged) flagged = "too_fast";
    } else if (beat.visible && beat.focused) {
      credit = Math.min(gap / 1000, MAX_CREDIT_PER_BEAT);
    }
  }

  if (heartbeats > MAX_BEATS_PER_SESSION && !flagged) {
    flagged = "too_many_beats";
    notes.push("too_many_beats");
  }

  const activeSeconds = prev.activeSeconds + Math.floor(credit);
  const maxScrollPct = Math.max(prev.maxScrollPct, scroll);
  const qualified = !flagged && activeSeconds >= opts.minQualifySeconds;
  const completed = qualified && maxScrollPct >= COMPLETION_SCROLL_PCT && activeSeconds >= MIN_COMPLETION_SECONDS;

  return {
    state: {
      activeSeconds,
      maxScrollPct,
      heartbeats,
      lastSeenMs: Math.max(prev.lastSeenMs, beat.nowMs),
      qualified,
      completed,
      flagged,
    },
    notes,
  };
}

/** Fraud signals known when a session starts. Any reason excludes the session from rewards. */
export function startFraudReasons(input: {
  sessionsTodayForVisitorArticle: number;
  sessionsIn10MinForIp: number;
  isProxy: boolean;
  jsEnabled: boolean;
}): string[] {
  const reasons: string[] = [];
  if (input.sessionsTodayForVisitorArticle >= MAX_SESSIONS_PER_VISITOR_ARTICLE_DAY) reasons.push("repeat_session");
  if (input.sessionsIn10MinForIp >= MAX_SESSIONS_PER_IP_10_MIN) reasons.push("ip_burst");
  if (input.isProxy) reasons.push("proxy");
  if (!input.jsEnabled) reasons.push("no_js");
  return reasons;
}

/** A session is genuine only when it qualified and carries no fraud flag. */
export function isGenuine(state: SessionState): boolean {
  return state.qualified && !state.flagged;
}
