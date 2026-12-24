/**
 * Desk → Competitions: full Author Competitions admin control.
 */
import { useEffect, useState } from "react";
import {
  competitionsFn,
  createCompetitionFn,
  updateCompetitionFn,
  setCompetitionStatusFn,
  toggleCompetitionFn,
  competitionLeaderboardFn,
  judgeCompetitionFn,
  disqualifyCompetitionEntryFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

const STATUSES = ["draft", "scheduled", "open", "active", "closed", "judged"];

export function AuthorCompetitionsAdminPanel({ isAdmin }: { isAdmin: boolean }) {
  const [list, setList] = useState<any[]>([]);
  const [formats, setFormats] = useState<any[]>([]);
  const [metrics, setMetrics] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [board, setBoard] = useState<any[] | null>(null);
  const [boardId, setBoardId] = useState("");

  const [form, setForm] = useState({
    title: "",
    topic: "",
    category: "business",
    description: "",
    featuredImage: "",
    rewardKes: "100000",
    maxWinners: "5",
    engagementMetric: "combined",
    formatType: "weekly",
    startsAt: "",
    endsAt: "",
    minViews: "0",
    minEngagement: "0",
    maxParticipants: "0",
    requireImages: "2",
    rulesMd: "",
    visibleToAuthors: true,
    status: "open",
  });

  async function reload() {
    const data = await competitionsFn();
    setList(data.competitions || []);
    setFormats(data.formats || []);
    setMetrics(data.metrics || []);
  }

  useEffect(() => {
    void reload().catch((e) => setMsg(e instanceof Error ? e.message : "Load failed"));
  }, []);

  function setF(key: string, value: any) {
    setForm((s) => ({ ...s, [key]: value }));
  }

  async function create() {
    setBusy(true);
    setMsg("");
    try {
      const pool = Math.round(Number(form.rewardKes) * 100) || 0;
      const maxW = Math.min(20, Math.max(1, Number(form.maxWinners) || 3));
      await createCompetitionFn({
        data: {
          title: form.title,
          topic: form.topic,
          category: form.category,
          description: form.description,
          featuredImage: form.featuredImage,
          rewardCents: pool,
          maxWinners: maxW,
          engagementMetric: form.engagementMetric,
          formatType: form.formatType,
          startsAt: form.startsAt || undefined,
          endsAt: form.endsAt || undefined,
          minViews: Number(form.minViews) || 0,
          minEngagement: Number(form.minEngagement) || 0,
          maxParticipants: Number(form.maxParticipants) || 0,
          requireImages: Number(form.requireImages) || 2,
          rulesMd: form.rulesMd,
          visibleToAuthors: form.visibleToAuthors,
          status: form.status,
        },
      });
      setMsg("Competition created. Authors can enter when status is open/active and visible.");
      setForm((s) => ({ ...s, title: "", topic: "", description: "" }));
      await reload();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Create failed");
    } finally {
      setBusy(false);
    }
  }

  async function loadBoard(id: string) {
    setBoardId(id);
    setBusy(true);
    try {
      const rows = await competitionLeaderboardFn({ data: { id } });
      setBoard(rows || []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Leaderboard failed");
    } finally {
      setBusy(false);
    }
  }

  if (!isAdmin) {
    return (
      <section className="space-y-4">
        <h2 className="font-serif text-3xl">Author competitions</h2>
        <p className="text-sm text-mute">Browse open challenges on <a className="text-claret underline" href="/competitions">/competitions</a>.</p>
        <ul className="space-y-3">
          {list.map((c) => (
            <li key={c.id} className="rounded-xl border border-line bg-card p-4">
              <p className="font-semibold text-ink">{c.title}</p>
              <p className="text-sm text-mute">{c.topic}</p>
              <p className="mt-1 text-xs text-mute">
                {(c.rewardCents / 100).toLocaleString()} {c.currency} · {c.status} · {c.entryCount} entries
              </p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="space-y-8">
      <div className="border-b border-line pb-5">
        <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-claret">Author rewards</p>
        <h2 className="mt-1 font-serif text-3xl tracking-tight text-ink">Author competitions</h2>
        <p className="mt-1 max-w-3xl text-sm text-mute">
          Create challenges with locked titles and categories. Rankings use verified engagement. Prize payouts are recorded as{" "}
          <strong>competition_prize</strong> (separate author-reward expense — not advertising revenue).
        </p>
      </div>

      {msg ? <p className="rounded-lg border border-line bg-card px-3 py-2 text-sm text-claret">{msg}</p> : null}

      <form
        className="space-y-4 rounded-2xl border border-line bg-card p-5 shadow-sm"
        onSubmit={(e) => {
          e.preventDefault();
          void create();
        }}
      >
        <h3 className="font-serif text-xl">Create competition</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Competition name">
            <input className={inputClass} required value={form.title} onChange={(e) => setF("title", e.target.value)} />
          </Field>
          <Field label="Format">
            <select className={inputClass} value={form.formatType} onChange={(e) => setF("formatType", e.target.value)}>
              {(formats.length ? formats : [{ key: "weekly", label: "Weekly" }]).map((f: any) => (
                <option key={f.key} value={f.key}>
                  {f.label}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <Field label="Locked topic title (authors cannot change this)">
          <input className={inputClass} required value={form.topic} onChange={(e) => setF("topic", e.target.value)} placeholder="e.g. The Future of Digital Banking in Kenya" />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Locked category">
            <input className={inputClass} value={form.category} onChange={(e) => setF("category", e.target.value)} />
          </Field>
          <Field label="Featured image URL">
            <input className={inputClass} value={form.featuredImage} onChange={(e) => setF("featuredImage", e.target.value)} />
          </Field>
        </div>
        <Field label="Description / writing instructions">
          <textarea className={areaClass} rows={3} value={form.description} onChange={(e) => setF("description", e.target.value)} />
        </Field>
        <Field label="Rules (optional)">
          <textarea className={areaClass} rows={3} value={form.rulesMd} onChange={(e) => setF("rulesMd", e.target.value)} />
        </Field>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Prize pool (KES)">
            <input className={inputClass} type="number" value={form.rewardKes} onChange={(e) => setF("rewardKes", e.target.value)} />
          </Field>
          <Field label="Number of winners (1–20)">
            <input className={inputClass} type="number" min={1} max={20} value={form.maxWinners} onChange={(e) => setF("maxWinners", e.target.value)} />
          </Field>
          <Field label="Engagement criteria">
            <select className={inputClass} value={form.engagementMetric} onChange={(e) => setF("engagementMetric", e.target.value)}>
              {(metrics.length ? metrics : [{ key: "combined", label: "Combined" }]).map((m: any) => (
                <option key={m.key} value={m.key}>
                  {m.label}
                </option>
              ))}
            </select>
          </Field>
          <Field label="Status">
            <select className={inputClass} value={form.status} onChange={(e) => setF("status", e.target.value)}>
              {STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <Field label="Start">
            <input className={inputClass} type="datetime-local" value={form.startsAt} onChange={(e) => setF("startsAt", e.target.value)} />
          </Field>
          <Field label="Closing deadline">
            <input className={inputClass} type="datetime-local" value={form.endsAt} onChange={(e) => setF("endsAt", e.target.value)} />
          </Field>
          <Field label="Min views">
            <input className={inputClass} type="number" value={form.minViews} onChange={(e) => setF("minViews", e.target.value)} />
          </Field>
          <Field label="Min engagement score">
            <input className={inputClass} type="number" value={form.minEngagement} onChange={(e) => setF("minEngagement", e.target.value)} />
          </Field>
        </div>
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label="Max participants (0 = unlimited)">
            <input className={inputClass} type="number" value={form.maxParticipants} onChange={(e) => setF("maxParticipants", e.target.value)} />
          </Field>
          <Field label="Required images (2–3)">
            <input className={inputClass} type="number" min={1} max={3} value={form.requireImages} onChange={(e) => setF("requireImages", e.target.value)} />
          </Field>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.visibleToAuthors} onChange={(e) => setF("visibleToAuthors", e.target.checked)} />
          Visible on author dashboard
        </label>
        <button type="submit" className={btnClass + " bg-claret text-white"} disabled={busy}>
          Create competition
        </button>
      </form>

      <div className="space-y-4">
        <h3 className="font-serif text-xl">All competitions</h3>
        {list.length === 0 ? (
          <p className="text-sm text-mute">No competitions yet.</p>
        ) : (
          list.map((c) => (
            <article key={c.id} className="rounded-2xl border border-line bg-card p-5 shadow-sm">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <div className="flex flex-wrap gap-2">
                    <span className="rounded-full border border-line px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-mute">
                      {c.status}
                    </span>
                    <span className="rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-amber-900">
                      {c.formatType}
                    </span>
                  </div>
                  <h4 className="mt-1 font-serif text-xl text-ink">{c.title}</h4>
                  <p className="text-sm text-mute">
                    Topic: <span className="font-medium text-ink">{c.topic}</span> · {c.category || "—"}
                  </p>
                  <p className="mt-1 text-xs text-mute">
                    Pool {(c.rewardCents / 100).toLocaleString()} {c.currency} · {c.maxWinners} winners · metric {c.engagementMetric} ·{" "}
                    {c.entryCount} entries
                    {c.endsAt ? ` · ends ${String(c.endsAt).slice(0, 16)}` : ""}
                  </p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <button type="button" className={btnLine + " text-xs"} disabled={busy} onClick={() => void loadBoard(c.id)}>
                    Leaderboard
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    disabled={busy}
                    onClick={() =>
                      void toggleCompetitionFn({ data: { id: c.id, visible: !c.visibleToAuthors } }).then(() => reload())
                    }
                  >
                    {c.visibleToAuthors ? "Hide from authors" : "Show to authors"}
                  </button>
                  <select
                    className={inputClass + " text-xs"}
                    value={c.status}
                    disabled={busy}
                    onChange={(e) =>
                      void setCompetitionStatusFn({ data: { id: c.id, status: e.target.value } }).then(() => reload())
                    }
                  >
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    className={btnClass + " text-xs"}
                    disabled={busy || c.status === "judged"}
                    onClick={() =>
                      void judgeCompetitionFn({ data: { competitionId: c.id } })
                        .then((r: any) => setMsg(r?.message || "Judged"))
                        .then(() => reload())
                        .then(() => loadBoard(c.id))
                    }
                  >
                    Auto-judge & pay prizes
                  </button>
                </div>
              </div>
              {boardId === c.id && board ? (
                <div className="mt-4 overflow-hidden rounded-xl border border-line">
                  <table className="w-full text-left text-sm">
                    <thead className="bg-paper/80 text-[10px] font-bold uppercase tracking-wide text-mute">
                      <tr>
                        <th className="px-3 py-2">#</th>
                        <th className="px-3 py-2">Article</th>
                        <th className="px-3 py-2">Author</th>
                        <th className="px-3 py-2">Score</th>
                        <th className="px-3 py-2">Status</th>
                        <th className="px-3 py-2" />
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-line">
                      {board.map((row, i) => (
                        <tr key={row.id}>
                          <td className="px-3 py-2">{row.rank || i + 1}</td>
                          <td className="px-3 py-2 font-medium">{row.title || row.articleId}</td>
                          <td className="px-3 py-2 text-mute">{row.authorName || "—"}</td>
                          <td className="px-3 py-2">{row.score}</td>
                          <td className="px-3 py-2">{row.status}</td>
                          <td className="px-3 py-2 text-right">
                            {!row.disqualified ? (
                              <button
                                type="button"
                                className="text-xs font-semibold text-red-700"
                                disabled={busy}
                                onClick={() =>
                                  void disqualifyCompetitionEntryFn({
                                    data: { entryId: row.id, reason: "Admin disqualification" },
                                  }).then(() => loadBoard(c.id))
                                }
                              >
                                Disqualify
                              </button>
                            ) : (
                              <span className="text-xs text-mute">DQ</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              ) : null}
            </article>
          ))
        )}
      </div>
    </section>
  );
}
