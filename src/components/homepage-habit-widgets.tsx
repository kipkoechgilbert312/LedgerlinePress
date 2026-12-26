/**
 * Presentable front-page habit widgets — data-driven from homepage_widgets registry.
 */
import { T } from "@/lib/site-copy";
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  getTodayBriefingFn,
  getDebateOfDayFn,
  getQuestionOfDayFn,
  getUtilityBarFn,
  getAuthorOfDayFn,
  getFactcheckTodayFn,
  getLiveSponsoredSlotsFn,
  checkinStreakFn,
  voteDebateFn,
  myStreakFn,
} from "@/lib/news/habit-staff-function";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass } from "@/components/ui";

function Card({ title, children, className = "" }: { title?: string; children: React.ReactNode; className?: string }) {
  return (
    <section className={`rounded-2xl border border-line bg-card p-4 shadow-sm ${className}`}>
      {title ? <h2 className="text-sm font-semibold tracking-tight text-ink mb-2">{title}</h2> : null}
      {children}
    </section>
  );
}

export function BreakingFlashBar({ text }: { text?: string }) {
  const [on, setOn] = useState(false);
  if (!text) return null;
  return (
    <div className="flex items-center gap-2 rounded-xl bg-claret/10 border border-claret/30 px-3 py-2 text-sm">
      <span className="font-bold text-claret uppercase text-[10px] tracking-wider"><T k="homepagehabitwidgets_breaking" /></span>
      <span className="flex-1 truncate">{text}</span>
      <button type="button" className="text-[10px] underline" onClick={() => setOn(!on)}><T k="homepagehabitwidgets_sound" />{" "}{on ? "on" : "off"}
      </button>
    </div>
  );
}

export function DailyBriefingWidget() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    getTodayBriefingFn({ data: { edition: "morning" } })
      .then(setData)
      .catch(() => null);
  }, []);
  if (!data) return null;
  let bullets: any[] = [];
  try {
    bullets = JSON.parse(data.bullets_json || "[]");
  } catch {
    /* */
  }
  return (
    <Card title={data.title || "What matters today"}>
      <ol className="list-decimal pl-4 space-y-1 text-sm">
        {(bullets || []).slice(0, 5).map((b, i) => (
          <li key={i}>
            {b.href ? (
              <Link to={b.href} className="hover:underline">
                {b.text || b}
              </Link>
            ) : (
              <span>{typeof b === "string" ? b : b.text}</span>
            )}
          </li>
        ))}
      </ol>
      {data.is_premium ? (
        <p className="mt-2 text-xs text-mute">
          <Link to="/premium" className="underline text-teal-800"><T k="homepagehabitwidgets_unlock_full_briefing" />{" "}</Link>
        </p>
      ) : null}
    </Card>
  );
}

export function StreakCheckinWidget() {
  const { user } = useCurrentUserState();
  const [streak, setStreak] = useState<any>(null);
  const [msg, setMsg] = useState("");
  useEffect(() => {
    if (user) myStreakFn().then(setStreak).catch(() => null);
  }, [user]);
  if (!user) {
    return (
      <Card title="Daily streak">
        <p className="text-xs text-mute">
          <Link to="/join" className="underline"><T k="homepagehabitwidgets_sign_in" />{" "}</Link>{" "}<T k="homepagehabitwidgets_to_start_a_visit_streak_and_earn_rewards" />{" "}</p>
      </Card>
    );
  }
  return (
    <Card title="Daily streak">
      <p className="text-2xl font-semibold tabular-nums">{streak?.current_streak ?? 0}{" "}<T k="homepagehabitwidgets_days" /></p>
      <p className="text-xs text-mute"><T k="homepagehabitwidgets_longest" />{" "}{streak?.longest_streak ?? 0}</p>
      <button
        type="button"
        className={btnClass + " mt-2 text-xs"}
        onClick={() =>
          void checkinStreakFn()
            .then((r) => {
              if (!r || typeof r !== "object") {
                throw new Error("Streak check-in returned no data. Please try again.");
              }
              setStreak({ current_streak: r.currentStreak ?? 0, longest_streak: r.longestStreak ?? 0 });
              setMsg(r.alreadyCheckedIn ? "Already checked in today" : "Checked in!");
            })
            .catch((e) => setMsg(e?.message || "Failed"))
        }
      ><T k="homepagehabitwidgets_check_in_today" />{" "}</button>
      {msg ? <p className="text-xs mt-1">{msg}</p> : null}
    </Card>
  );
}

export function UtilityBarWidget() {
  const [data, setData] = useState<any>(null);
  useEffect(() => {
    getUtilityBarFn().then(setData).catch(() => null);
  }, []);
  if (!data) {
    return (
      <Card title="Today in your area">
        <p className="text-xs text-mute"><T k="homepagehabitwidgets_fuel_weather_and_rates_appear_when_admin" /></p>
      </Card>
    );
  }
  let fuel: any = {};
  let rates: any = {};
  try {
    fuel = JSON.parse(data.fuel_json || "{}");
    rates = JSON.parse(data.rates_json || "{}");
  } catch {
    /* */
  }
  return (
    <Card title="Utility bar">
      <div className="flex flex-wrap gap-3 text-xs">
        {fuel.petrol ? <span><T k="homepagehabitwidgets_petrol" />{" "}<strong>{fuel.petrol}</strong></span> : null}
        {fuel.diesel ? <span><T k="homepagehabitwidgets_diesel" />{" "}<strong>{fuel.diesel}</strong></span> : null}
        {rates.USD ? <span><T k="homepagehabitwidgets_usd" />{" "}<strong>{rates.USD}</strong></span> : null}
        {data.transport_tip ? <span className="text-mute">{data.transport_tip}</span> : null}
      </div>
      {data.sponsored_by ? (
        <p className="text-[10px] text-mute mt-2"><T k="homepagehabitwidgets_sponsored_by" />{" "}{data.sponsored_by}</p>
      ) : null}
    </Card>
  );
}

export function DebateOfDayWidget() {
  const { user } = useCurrentUserState();
  const [d, setD] = useState<any>(null);
  useEffect(() => {
    getDebateOfDayFn().then(setD).catch(() => null);
  }, []);
  if (!d) return null;
  const total = Math.max(1, Number(d.votes_a) + Number(d.votes_b));
  return (
    <Card title="Debate of the day">
      <p className="text-sm font-medium">{d.title}</p>
      <div className="mt-2 flex gap-2">
        <button
          type="button"
          className={btnClass + " flex-1 text-xs"}
          disabled={!user}
          onClick={() => void voteDebateFn({ data: { debateId: d.id, side: "a" } }).then(() => getDebateOfDayFn().then(setD))}
        >
          {d.side_a} ({d.votes_a})
        </button>
        <button
          type="button"
          className={btnClass + " flex-1 text-xs"}
          disabled={!user}
          onClick={() => void voteDebateFn({ data: { debateId: d.id, side: "b" } }).then(() => getDebateOfDayFn().then(setD))}
        >
          {d.side_b} ({d.votes_b})
        </button>
      </div>
      <div className="mt-2 h-1.5 rounded-full bg-muted overflow-hidden">
        <div className="h-full bg-teal-600" style={{ width: `${(Number(d.votes_a) / total) * 100}%` }} />
      </div>
    </Card>
  );
}

export function AuthorOfDayWidget() {
  const [a, setA] = useState<any>(null);
  useEffect(() => {
    getAuthorOfDayFn().then(setA).catch(() => null);
  }, []);
  if (!a) return null;
  return (
    <Card title="Author of the day">
      <p className="text-sm font-medium">{a.display_name || a.handle}</p>
      <p className="text-xs text-mute mt-1">{a.blurb}</p>
      <Link to="/support" className="text-xs underline text-teal-800 mt-2 inline-block"><T k="homepagehabitwidgets_support_this_writer" />{" "}</Link>
    </Card>
  );
}

export function FactcheckWidget() {
  const [f, setF] = useState<any>(null);
  useEffect(() => {
    getFactcheckTodayFn().then(setF).catch(() => null);
  }, []);
  if (!f) return null;
  return (
    <Card title="Fact-check of the day">
      <p className="text-sm">{f.claim}</p>
      <p className="mt-1 text-xs font-semibold uppercase text-teal-800">{f.verdict}</p>
      <p className="text-xs text-mute mt-1">{f.explanation}</p>
    </Card>
  );
}

export function SponsoredGoodMorning() {
  const [slots, setSlots] = useState<any[]>([]);
  useEffect(() => {
    getLiveSponsoredSlotsFn()
      .then((r) => setSlots((r as any[]).filter((s) => s.slot_key === "good_morning" || s.slot_key === "good_morning_sponsor")))
      .catch(() => null);
  }, []);
  const s = slots[0];
  if (!s) return null;
  return (
    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm">
      <p className="text-[10px] uppercase tracking-wider text-amber-800"><T k="homepagehabitwidgets_good_morning_sponsored" /></p>
      <p className="font-medium">{s.headline || s.brand_name}</p>
      {s.cta_url ? (
        <a href={s.cta_url} className="text-xs underline" target="_blank" rel="noreferrer"><T k="homepagehabitwidgets_learn_more" />{" "}</a>
      ) : null}
    </div>
  );
}

/** Compose default homepage habit stack (admin can reorder via homepage_widgets). */
export function HomepageHabitStack() {
  return (
    <div className="space-y-3">
      <SponsoredGoodMorning />
      <DailyBriefingWidget />
      <div className="grid gap-3 sm:grid-cols-2">
        <StreakCheckinWidget />
        <UtilityBarWidget />
      </div>
      <DebateOfDayWidget />
      <div className="grid gap-3 sm:grid-cols-2">
        <AuthorOfDayWidget />
        <FactcheckWidget />
      </div>
    </div>
  );
}
