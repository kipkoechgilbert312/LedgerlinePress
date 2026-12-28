/**
 * "Personalize homepage" panel (strategy sections 3, 6 and 14). A lightweight dialog,
 * not a second dashboard. Every control is reversible, and every hidden section can be
 * shown again. Works for signed-out visitors (choices stay on the device) and for
 * signed-in readers (choices are stored to their account).
 */
import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { HOME_SECTIONS, ORDERABLE_LABELS, ORDERABLE_SECTION_KEYS } from "@/lib/news/home-sections";
import { EMPTY_HOME_PREFS, type HomePrefs } from "@/lib/news/home-prefs";
import { FEED_BALANCES, type FeedBalance } from "@/lib/news/home-rank";
import { listAllFranchisesFn } from "@/lib/news/franchise";
import { listPublicNavFn } from "@/lib/news/nav-layout-function";
import { buildServiceDirectory } from "@/lib/news/service-directory";
import { listTopicBarFn } from "@/lib/news/topic-bar-function";
import { KENYA_COUNTIES, MAX_LOCATIONS, locationSlug } from "@/lib/news/locations";
import { INTEREST_CATALOGUE, INTEREST_GROUPS, interestKey, type InterestGroup } from "@/lib/news/interests";
import { EMPLOYMENT_TYPES, EXPERIENCE_LEVELS } from "@/lib/news/job-signals";
import { getHomepageEditorialSectionsFn } from "@/lib/news/api-functions";
import { getFollowedAuthorsFn } from "@/lib/news/home-prefs-function";
import { toggleFollowFn } from "@/lib/news/api-functions";

export const MAX_PINS = 8;
export const MAX_SECTION_TOGGLES = 40;

const BALANCE_LABELS: Record<FeedBalance, string> = {
  balanced: "Balanced (default)",
  latest: "More latest news",
  interests: "More from my interests",
};

const GROUP_LABELS: Record<InterestGroup, string> = {
  team: "Teams and leagues",
  sector: "Business sectors",
  career: "Career fields",
  recipe: "Recipe types",
  hope: "Hope themes",
};

type Option = { key: string; label: string };

function toggle(list: string[], key: string): string[] {
  return list.includes(key) ? list.filter((k) => k !== key) : [...list, key];
}

function move(list: string[], key: string, dir: -1 | 1): string[] {
  const i = list.indexOf(key);
  const j = i + dir;
  if (i < 0 || j < 0 || j >= list.length) return list;
  const next = [...list];
  [next[i], next[j]] = [next[j], next[i]];
  return next;
}

export function PersonalizePanel({
  open,
  prefs,
  signedIn,
  onClose,
  onSave,
  onReset,
}: {
  open: boolean;
  prefs: HomePrefs;
  signedIn: boolean;
  onClose: () => void;
  onSave: (next: HomePrefs) => Promise<boolean>;
  onReset: () => Promise<boolean>;
}) {
  const [draft, setDraft] = useState<HomePrefs>(prefs);
  const [topics, setTopics] = useState<Option[]>([]);
  const [franchises, setFranchises] = useState<Option[]>([]);
  const [services, setServices] = useState<Option[]>([]);
  const [editorial, setEditorial] = useState<Option[]>([]);
  const [authors, setAuthors] = useState<Option[]>([]);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const firstRef = useRef<HTMLButtonElement | null>(null);

  useEffect(() => {
    if (!open) return;
    setDraft(prefs);
    setMessage("");
    // Each option list loads on its own: a failed list shows empty, never blocks saving.
    void listTopicBarFn()
      .then((rows: any) => setTopics((Array.isArray(rows) ? rows : []).map((r: any) => ({ key: String(r.slug), label: String(r.label) }))))
      .catch(() => setTopics([]));
    void listAllFranchisesFn()
      .then((rows: any) => setFranchises((Array.isArray(rows) ? rows : []).map((r: any) => ({ key: String(r.slug), label: String(r.name) }))))
      .catch(() => setFranchises([]));
    void listPublicNavFn({ data: { location: "top" } })
      .then((r: any) => setServices(buildServiceDirectory(Array.isArray(r) ? r : r?.links || []).map((e) => ({ key: e.href, label: e.label }))))
      .catch(() => setServices([]));
    void getHomepageEditorialSectionsFn({ data: { limitSections: MAX_SECTION_TOGGLES } })
      .then((rows: any) => setEditorial((Array.isArray(rows) ? rows : []).map((s: any) => ({ key: `ed:${s.slug}`, label: String(s.title || s.slug) }))))
      .catch(() => setEditorial([]));
    if (signedIn) {
      void getFollowedAuthorsFn()
        .then((rows: any) => setAuthors((Array.isArray(rows) ? rows : []).map((r: any) => ({ key: String(r.key), label: String(r.name) }))))
        .catch(() => setAuthors([]));
    } else {
      setAuthors([]);
    }
    setTimeout(() => firstRef.current?.focus(), 0);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        return;
      }
      // Keep keyboard focus inside the dialog (focus trap).
      if (e.key === "Tab" && dialogRef.current) {
        const found = Array.from(dialogRef.current.querySelectorAll("button, input, select, a[href]")) as HTMLElement[];
        const items = found.filter((el) => !el.hasAttribute("disabled"));
        if (!items.length) return;
        const first = items[0];
        const last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  // Section order: the saved order first, then every orderable block not yet placed.
  const displayOrder = [...draft.sectionOrder.filter((k) => ORDERABLE_SECTION_KEYS.includes(k)), ...ORDERABLE_SECTION_KEYS.filter((k) => !draft.sectionOrder.includes(k))];
  const hideable = HOME_SECTIONS.filter((s) => s.hideable && s.key !== "platform-modules");

  const save = async () => {
    setBusy(true);
    const ok = await onSave({ ...draft, sectionOrder: displayOrder });
    setBusy(false);
    if (ok) onClose();
    else setMessage("We could not save your choices. Please try again.");
  };

  const reset = async () => {
    setBusy(true);
    const ok = await onReset();
    setBusy(false);
    if (ok) {
      setDraft({ ...EMPTY_HOME_PREFS });
      onClose();
    } else setMessage("We could not reset your choices. Please try again.");
  };

  const unfollowAuthor = async (key: string) => {
    try {
      await toggleFollowFn({ data: { type: "author", key } });
      setAuthors((a) => a.filter((x) => x.key !== key));
    } catch {
      setMessage("We could not change that follow. Please try again.");
    }
  };

  const chip = (checked: boolean, disabled: boolean, label: string, onChange: () => void, key: string) => (
    <label key={key} className={"inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold " + (disabled ? "cursor-not-allowed border-neutral-200 text-neutral-400" : "cursor-pointer border-neutral-300")}>
      <input type="checkbox" className="accent-rose-700" disabled={disabled} checked={checked} onChange={onChange} />
      {label}
    </label>
  );

  return (
    <div className="fixed inset-0 z-[80] flex items-end justify-center bg-black/50 p-0 sm:items-center sm:p-4" onMouseDown={(e) => { if (e.target === e.currentTarget) onClose(); }}>
      <div ref={dialogRef} role="dialog" aria-modal="true" aria-labelledby="personalize-title" className="flex max-h-[92vh] w-full max-w-2xl flex-col overflow-hidden rounded-t-2xl bg-white text-neutral-900 shadow-2xl sm:rounded-2xl">
        <div className="flex items-start justify-between gap-3 border-b border-neutral-200 p-4">
          <div>
            <h2 id="personalize-title" className="font-serif text-xl font-bold">Personalize your homepage</h2>
            <p className="mt-1 text-xs text-neutral-600">
              {signedIn ? "Your choices are saved to your account." : "Your choices stay on this device. Sign in to keep them with your account."} Every service stays in All services.
            </p>
          </div>
          <button ref={firstRef} type="button" onClick={onClose} className="rounded-md border border-neutral-300 px-3 py-1 text-sm font-semibold hover:bg-neutral-100" aria-label="Close personalize panel">
            Close
          </button>
        </div>

        <div className="space-y-6 overflow-y-auto p-4">
          <fieldset>
            <legend className="text-sm font-bold">Topics you follow</legend>
            <p className="mb-2 text-xs text-neutral-600">Your front page and trending rails favour these topics.</p>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => chip(draft.topics.includes(t.key), draft.mutedTopics.includes(t.key), t.label, () => setDraft({ ...draft, topics: toggle(draft.topics, t.key) }), `t-${t.key}`))}
              {!topics.length ? <p className="text-xs text-neutral-500">Topics are unavailable right now.</p> : null}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold">Topics you want less of</legend>
            <p className="mb-2 text-xs text-neutral-600">A muted topic never appears in your personal blocks. Breaking news still does.</p>
            <div className="flex flex-wrap gap-2">
              {topics.map((t) => chip(draft.mutedTopics.includes(t.key), false, t.label, () => setDraft({ ...draft, mutedTopics: toggle(draft.mutedTopics, t.key), topics: draft.mutedTopics.includes(t.key) ? draft.topics : draft.topics.filter((x) => x !== t.key) }), `m-${t.key}`))}
            </div>
          </fieldset>

          {INTEREST_GROUPS.map((g) => (
            <fieldset key={g}>
              <legend className="text-sm font-bold">{GROUP_LABELS[g]}</legend>
              <div className="mt-2 flex flex-wrap gap-2">
                {INTEREST_CATALOGUE[g].map((it) => {
                  const key = interestKey(g, it.value);
                  return chip(draft.interests.includes(key), false, it.label, () => setDraft({ ...draft, interests: toggle(draft.interests, key) }), `i-${key}`);
                })}
              </div>
            </fieldset>
          ))}

          <fieldset>
            <legend className="text-sm font-bold">Job preferences</legend>
            <p className="mb-2 text-xs text-neutral-600">Used to order the jobs band. Your CV skills are used too, when you have a CV.</p>
            <div className="flex flex-wrap gap-2">
              {EMPLOYMENT_TYPES.map((e) => chip(draft.jobPrefs.includes(`employment:${e.value}`), false, e.label, () => setDraft({ ...draft, jobPrefs: toggle(draft.jobPrefs, `employment:${e.value}`) }), `je-${e.value}`))}
              {EXPERIENCE_LEVELS.map((e) => chip(draft.jobPrefs.includes(`experience:${e.value}`), false, e.label, () => setDraft({ ...draft, jobPrefs: toggle(draft.jobPrefs, `experience:${e.value}`) }), `jx-${e.value}`))}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold">Your counties (up to {MAX_LOCATIONS})</legend>
            <p className="mb-2 text-xs text-neutral-600">Local stories from these counties rise in your feed. Choosing a county is optional and explains why it helps.</p>
            <div className="flex flex-wrap gap-2">
              {KENYA_COUNTIES.map((c) => {
                const key = locationSlug(c);
                const chosen = draft.locations.includes(key);
                return chip(chosen, !chosen && draft.locations.length >= MAX_LOCATIONS, c, () => setDraft({ ...draft, locations: toggle(draft.locations, key) }), `c-${key}`);
              })}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold">Franchises you follow</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {franchises.map((f) => chip(draft.franchises.includes(f.key), false, f.label, () => setDraft({ ...draft, franchises: toggle(draft.franchises, f.key) }), `f-${f.key}`))}
              {!franchises.length ? <p className="text-xs text-neutral-500">Franchises are unavailable right now.</p> : null}
            </div>
          </fieldset>

          {signedIn ? (
            <fieldset>
              <legend className="text-sm font-bold">Authors and columnists you follow</legend>
              <ul className="mt-2 space-y-1 text-sm">
                {authors.map((a) => (
                  <li key={a.key} className="flex items-center justify-between gap-2">
                    <span>{a.label}</span>
                    <button type="button" onClick={() => unfollowAuthor(a.key)} className="rounded-md border border-neutral-300 px-2 py-0.5 text-xs font-semibold hover:bg-neutral-100">Unfollow</button>
                  </li>
                ))}
                {!authors.length ? <li className="text-xs text-neutral-500">You are not following any authors yet. Follow a columnist from their story page.</li> : null}
              </ul>
            </fieldset>
          ) : null}

          <fieldset>
            <legend className="text-sm font-bold">Pinned services (up to {MAX_PINS})</legend>
            <p className="mb-2 text-xs text-neutral-600">Pinned services appear first in your quick links. The full directory never changes.</p>
            <div className="flex flex-wrap gap-2">
              {services.map((s) => {
                const pinned = draft.pins.includes(s.key);
                return chip(pinned, !pinned && draft.pins.length >= MAX_PINS, s.label, () => setDraft({ ...draft, pins: toggle(draft.pins, s.key) }), `p-${s.key}`);
              })}
              {!services.length ? <p className="text-xs text-neutral-500">Services are unavailable right now.</p> : null}
            </div>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold">Homepage sections</legend>
            <p className="mb-2 text-xs text-neutral-600">Hide a section, show it again, or move a lower-page block up or down. Breaking news and sponsored placements are always shown.</p>
            <div className="grid gap-2 sm:grid-cols-2">
              {hideable.map((s) => chip(!draft.hidden.includes(s.key), false, `Show ${s.label}`, () => setDraft({ ...draft, hidden: toggle(draft.hidden, s.key) }), `h-${s.key}`))}
              {editorial.map((s) => chip(!draft.hidden.includes(s.key), false, `Show ${s.label}`, () => setDraft({ ...draft, hidden: toggle(draft.hidden, s.key) }), `h-${s.key}`))}
            </div>
            <ol className="mt-4 space-y-1 text-sm" aria-label="Order of lower-page blocks">
              {displayOrder.map((k, i) => (
                <li key={k} className="flex items-center justify-between gap-2 rounded-lg border border-neutral-200 px-2 py-1">
                  <span>{i + 1}. {ORDERABLE_LABELS[k] ?? k}</span>
                  <span className="flex gap-1">
                    <button type="button" aria-label={`Move ${ORDERABLE_LABELS[k] ?? k} up`} disabled={i === 0} onClick={() => setDraft({ ...draft, sectionOrder: move(displayOrder, k, -1) })} className="rounded border border-neutral-300 px-2 py-0.5 text-xs disabled:opacity-40">Up</button>
                    <button type="button" aria-label={`Move ${ORDERABLE_LABELS[k] ?? k} down`} disabled={i === displayOrder.length - 1} onClick={() => setDraft({ ...draft, sectionOrder: move(displayOrder, k, 1) })} className="rounded border border-neutral-300 px-2 py-0.5 text-xs disabled:opacity-40">Down</button>
                  </span>
                </li>
              ))}
            </ol>
          </fieldset>

          <fieldset>
            <legend className="text-sm font-bold">Feed balance</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {FEED_BALANCES.map((b) => (
                <label key={b} className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-neutral-300 px-3 py-1 text-xs font-semibold">
                  <input type="radio" name="feed-balance" className="accent-rose-700" checked={draft.feedBalance === b} onChange={() => setDraft({ ...draft, feedBalance: b })} />
                  {BALANCE_LABELS[b]}
                </label>
              ))}
            </div>
          </fieldset>

          <p className="text-xs text-neutral-600">
            Notifications are controlled separately.{" "}
            <Link to="/notifications" className="font-semibold text-rose-700 underline" onClick={onClose}>Manage notification preferences</Link>
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-2 border-t border-neutral-200 p-4">
          <button type="button" onClick={reset} disabled={busy} className="rounded-md px-3 py-2 text-sm font-semibold text-neutral-700 underline disabled:opacity-50">
            Reset to default homepage
          </button>
          <div className="flex items-center gap-2">
            {message ? <p role="status" className="text-xs text-rose-700">{message}</p> : null}
            <button type="button" onClick={save} disabled={busy} className="rounded-md bg-rose-700 px-4 py-2 text-sm font-bold text-white hover:bg-rose-800 disabled:opacity-50">
              {busy ? "Saving…" : "Save choices"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
