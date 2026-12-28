/**
 * Welcome line and personalisation entry point at the top of the homepage (strategy
 * sections 2, 6, 7 and 9). Everyone can personalise: signed-out visitors keep their
 * choices on the device, signed-in readers keep them on their account. "Why am I
 * seeing this?" explains, in plain words, what is shaping this page.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { personalGreeting } from "@/lib/greeting";
import { useHomePrefs } from "@/lib/news/use-home-prefs";
import { PersonalizePanel } from "@/components/personalize-panel";
import { interestLabel } from "@/lib/news/interests";
import { locationName } from "@/lib/news/locations";

/** Anyone can open the panel from anywhere on the page with this event (for example the local board). */
export const OPEN_PERSONALIZE_EVENT = "ll-open-personalize";

export function PersonalHomeBar() {
  const { user, isPending } = useCurrentUserState();
  const home = useHomePrefs();
  const [open, setOpen] = useState(false);
  const [why, setWhy] = useState(false);
  const signedIn = !!user && !isPending;
  const ready = home.status === "ready" || home.status === "anon";

  useEffect(() => {
    const handler = () => setOpen(true);
    window.addEventListener(OPEN_PERSONALIZE_EVENT, handler);
    return () => window.removeEventListener(OPEN_PERSONALIZE_EVENT, handler);
  }, []);

  const p = home.prefs;
  const signals = [
    p.topics.length ? `${p.topics.length} followed topic${p.topics.length === 1 ? "" : "s"}` : null,
    p.interests.length ? `${p.interests.length} interest${p.interests.length === 1 ? "" : "s"}` : null,
    p.locations.length ? `local news for ${p.locations.map((l) => locationName(l) || l).join(", ")}` : null,
    p.franchises.length ? "followed franchises" : null,
    home.recentCategories.length ? `recent reading in ${home.recentCategories.join(", ")}` : null,
    p.mutedTopics.length ? `${p.mutedTopics.length} muted topic${p.mutedTopics.length === 1 ? "" : "s"}` : null,
    p.lessLike.length || p.moreLike.length ? "your more and less like this choices" : null,
    p.hiddenStories.length ? `${p.hiddenStories.length} hidden stor${p.hiddenStories.length === 1 ? "y" : "ies"}` : null,
  ].filter(Boolean) as string[];

  return (
    <section aria-label="Your homepage" className="mx-auto flex min-h-[44px] max-w-[1400px] flex-wrap items-center justify-between gap-2 px-3 pt-3 sm:px-5">
      <div className="min-w-0 flex-1">
        {signedIn && home.status === "ready" ? (
          <p className="text-sm font-semibold text-neutral-800">{personalGreeting(user?.displayName)}. Here is your front page.</p>
        ) : home.status === "error" && signedIn ? (
          <p className="text-sm text-neutral-600">Your personal choices are unavailable right now. The full front page is shown below.</p>
        ) : (
          <p className="text-sm text-neutral-700">
            Welcome to LedgerlinePress.{" "}
            {ready && home.isAnonymous ? "Your choices stay on this device. " : null}
            <Link to="/login" className="font-semibold text-rose-700 underline">Sign in</Link> to keep them with your account.
          </p>
        )}
        {ready && p.topics.length ? (
          <div className="mt-1 flex flex-wrap gap-1.5" aria-label="Topics you follow">
            {p.topics.slice(0, 8).map((t) => (
              <Link key={t} to="/section/$category" params={{ category: t }} className="rounded-full bg-neutral-900 px-2.5 py-0.5 text-[11px] font-bold text-white no-underline hover:bg-rose-700">
                {t}
              </Link>
            ))}
          </div>
        ) : null}
        {why ? (
          <div role="dialog" aria-label="Why am I seeing this?" className="mt-2 rounded-xl border border-neutral-200 bg-white p-3 text-xs text-neutral-800 shadow-md">
            <p className="font-bold">Why am I seeing this?</p>
            {signals.length ? (
              <p className="mt-1">This page is shaped by: {signals.join("; ")}.</p>
            ) : (
              <p className="mt-1">Nothing personal has been chosen yet, so you see editor picks, popular stories and every service. Choose topics or counties to tailor it.</p>
            )}
            <p className="mt-1">Breaking news and editor picks are never removed by your choices. Change any of this in Personalize homepage.</p>
            <button type="button" onClick={() => setWhy(false)} className="mt-2 font-semibold text-rose-700 underline">Close</button>
          </div>
        ) : null}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        {ready ? (
          <button type="button" onClick={() => setWhy((v) => !v)} aria-expanded={why} className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 hover:border-rose-500">
            Why am I seeing this?
          </button>
        ) : null}
        {ready ? (
          <button type="button" onClick={() => setOpen(true)} className="rounded-lg border border-neutral-300 bg-white px-3 py-1.5 text-xs font-bold text-neutral-900 hover:border-rose-500">
            Personalize homepage
          </button>
        ) : null}
        <Link to="/explore-services" className="rounded-lg bg-rose-700 px-3 py-1.5 text-xs font-bold text-white no-underline hover:bg-rose-800">
          Explore all services
        </Link>
      </div>
      {ready ? (
        <PersonalizePanel
          open={open}
          prefs={p}
          signedIn={signedIn}
          onClose={() => setOpen(false)}
          onSave={home.save}
          onReset={home.reset}
        />
      ) : null}
    </section>
  );
}
