/**
 * Desk panel — moderate Entertainment posts, competitions and settings.
 * All prices/commission from entertainment_settings (admin-managed).
 */
import { useEffect, useState } from "react";
import {
  adminListEntertainmentPostsFn,
  adminModerateEntertainmentPostFn,
  adminCreateEntertainmentCompetitionFn,
  adminSaveEntertainmentSettingsFn,
  entertainmentSettingsFn,
  listEntertainmentCompetitionsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

export function EntertainmentAdminPanel() {
  const [posts, setPosts] = useState<any[]>([]);
  const [comps, setComps] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [title, setTitle] = useState("");
  const [rules, setRules] = useState("");
  const [prize, setPrize] = useState("");
  const [busy, setBusy] = useState(false);

  async function refresh() {
    try {
      const [p, c, s] = await Promise.all([
        adminListEntertainmentPostsFn().catch(() => []),
        listEntertainmentCompetitionsFn().catch(() => []),
        entertainmentSettingsFn().catch(() => null),
      ]);
      setPosts(Array.isArray(p) ? p : []);
      setComps(Array.isArray(c) ? c : []);
      setSettings(s);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Entertainment</h2>
        <p className="text-sm text-mute">
          Moderate memes and videos, run competitions, set boost/feature prices. Creator accounts are service-isolated.
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
        <h3 className="font-semibold">Platform settings</h3>
        {settings ? (
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Page title">
              <input
                className={inputClass}
                defaultValue={settings.pageTitle}
                id="ent-title"
              />
            </Field>
            <Field label="Subtitle">
              <input className={inputClass} defaultValue={settings.pageSubtitle} id="ent-sub" />
            </Field>
            <Field label="Featured placement price (cents)">
              <input className={inputClass} type="number" defaultValue={settings.featuredPriceCents} id="ent-feat" />
            </Field>
            <Field label="Boost price (cents)">
              <input className={inputClass} type="number" defaultValue={settings.boostPriceCents} id="ent-boost" />
            </Field>
            <Field label="Creator commission (basis points, 7000 = 70%)">
              <input className={inputClass} type="number" defaultValue={settings.creatorCommissionBps} id="ent-bps" />
            </Field>
            <Field label="Moderation mode">
              <select className={inputClass} defaultValue={settings.moderationMode} id="ent-mod">
                <option value="review">Review before publish</option>
                <option value="open">Open publish</option>
              </select>
            </Field>
            <div className="sm:col-span-2">
              <Field label="Guidelines">
                <textarea className={areaClass} rows={3} defaultValue={settings.guidelines} id="ent-guide" />
              </Field>
            </div>
            <button
              type="button"
              className={btnClass + " bg-fuchsia-700 text-white"}
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void (async () => {
                  try {
                    await adminSaveEntertainmentSettingsFn({
                      data: {
                        pageTitle: (document.getElementById("ent-title") as HTMLInputElement)?.value,
                        pageSubtitle: (document.getElementById("ent-sub") as HTMLInputElement)?.value,
                        featuredPriceCents: Number((document.getElementById("ent-feat") as HTMLInputElement)?.value || 0),
                        boostPriceCents: Number((document.getElementById("ent-boost") as HTMLInputElement)?.value || 0),
                        creatorCommissionBps: Number((document.getElementById("ent-bps") as HTMLInputElement)?.value || 7000),
                        moderationMode: (document.getElementById("ent-mod") as HTMLSelectElement)?.value,
                        guidelines: (document.getElementById("ent-guide") as HTMLTextAreaElement)?.value,
                        enabled: true,
                      },
                    });
                    setMsg("Settings saved.");
                    await refresh();
                  } catch (e) {
                    setMsg(e instanceof Error ? e.message : "Save failed");
                  } finally {
                    setBusy(false);
                  }
                })();
              }}
            >
              Save settings
            </button>
          </div>
        ) : (
          <p className="text-sm text-mute">Loading settings…</p>
        )}
      </div>

      <div className="rounded-2xl border border-line bg-card p-4">
        <h3 className="font-semibold">Create competition</h3>
        <div className="mt-3 space-y-2">
          <input className={inputClass} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
          <textarea className={areaClass} rows={3} placeholder="Rules" value={rules} onChange={(e) => setRules(e.target.value)} />
          <input className={inputClass} placeholder="Prize note (admin-defined)" value={prize} onChange={(e) => setPrize(e.target.value)} />
          <button
            type="button"
            className={btnLine}
            onClick={() => {
              void (async () => {
                await adminCreateEntertainmentCompetitionFn({
                  data: { title, rules, prizeNote: prize, status: "open" },
                });
                setTitle("");
                setRules("");
                setPrize("");
                setMsg("Competition created.");
                await refresh();
              })();
            }}
          >
            Create competition
          </button>
        </div>
        <ul className="mt-4 divide-y divide-line text-sm">
          {comps.map((c) => (
            <li key={c.id} className="py-2">
              <strong>{c.title}</strong> · {c.status}
            </li>
          ))}
        </ul>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4">
        <h3 className="font-semibold">Moderate posts</h3>
        <ul className="mt-3 divide-y divide-line text-sm">
          {posts.map((p) => (
            <li key={p.id} className="flex flex-wrap items-center justify-between gap-2 py-2">
              <span>
                <strong>{p.title}</strong> · {p.status} · {p.authorName}
              </span>
              <span className="flex gap-1">
                <button
                  type="button"
                  className={btnLine + " text-xs"}
                  onClick={() =>
                    void adminModerateEntertainmentPostFn({ data: { id: p.id, status: "published" } }).then(refresh)
                  }
                >
                  Publish
                </button>
                <button
                  type="button"
                  className={btnLine + " text-xs"}
                  onClick={() =>
                    void adminModerateEntertainmentPostFn({
                      data: { id: p.id, status: "published", featured: true },
                    }).then(refresh)
                  }
                >
                  Feature
                </button>
                <button
                  type="button"
                  className={btnLine + " text-xs"}
                  onClick={() =>
                    void adminModerateEntertainmentPostFn({ data: { id: p.id, status: "rejected" } }).then(refresh)
                  }
                >
                  Reject
                </button>
              </span>
            </li>
          ))}
          {!posts.length ? <li className="py-2 text-mute">No posts yet.</li> : null}
        </ul>
      </div>
    </section>
  );
}
