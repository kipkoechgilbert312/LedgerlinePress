/**
 * Content Intelligence & Revival — desk editorial operations panel.
 * Honest metrics only; action statuses reflect real work performed.
 */
import { useEffect, useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  intelligenceOverviewFn,
  listRevivalActionsFn,
  transitionRevivalActionFn,
  scanRevivalOpportunitiesFn,
  auditArticleMediaFn,
  listMediaAuditFn,
  generateSocialCaptionsFn,
  publishToSocialNetworkFn,
  getSocialCredentialsPublicFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass } from "@/components/ui";

export function ContentIntelligencePanel() {
  const [overview, setOverview] = useState<any>(null);
  const [actions, setActions] = useState<any[]>([]);
  const [media, setMedia] = useState<any[]>([]);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState("");
  const [captions, setCaptions] = useState<any>(null);
  const [socialReady, setSocialReady] = useState<any>(null);

  async function refresh() {
    try {
      const [o, a, m] = await Promise.all([
        intelligenceOverviewFn().catch(() => null),
        listRevivalActionsFn({ data: { status: statusFilter || undefined, limit: 40 } }).catch(() => []),
        listMediaAuditFn().catch(() => []),
      ]);
      setOverview(o);
      setActions(Array.isArray(a) ? a : []);
      setMedia(Array.isArray(m) ? m : []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
    void getSocialCredentialsPublicFn().then(setSocialReady).catch(() => null);
  }, [statusFilter]);

  async function run(fn: () => Promise<any>, okMsg: string) {
    setBusy(true);
    setMsg("");
    try {
      const r = await fn();
      setMsg(okMsg + (r?.proposed != null ? ` (proposed ${r.proposed})` : r?.checked != null ? ` (checked ${r.checked}, broken ${r.broken})` : ""));
      await refresh();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Action failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="font-serif text-2xl text-ink">Content Intelligence & Revival</h2>
          <p className="mt-1 max-w-2xl text-sm text-mute">
            Recover underexposed and evergreen stories with controlled rediscovery. Labels stay understated on the
            public site. Metrics are observed only — never estimated.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            disabled={busy}
            className={btnClass + " bg-claret text-white"}
            onClick={() => void run(() => scanRevivalOpportunitiesFn({ data: { limit: 40, minAgeDays: 14 } }), "Scan finished.")}
          >
            Scan opportunities
          </button>
          <button
            type="button"
            disabled={busy}
            className={btnLine}
            onClick={() => void run(() => auditArticleMediaFn({ data: { limit: 25 } }), "Media audit finished.")}
          >
            Audit media
          </button>
        </div>
      </div>
      {msg ? <p className="text-sm text-teal-800">{msg}</p> : null}
      {overview?.metricsHonesty ? (
        <p className="rounded-xl border border-line bg-paper/60 px-3 py-2 text-xs text-mute">{overview.metricsHonesty}</p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {(overview?.byStatus || []).slice(0, 8).map((s: any) => (
          <div key={s.status} className="rounded-2xl border border-line bg-card p-4 shadow-sm">
            <p className="text-[11px] font-semibold uppercase tracking-wide text-mute">{s.status}</p>
            <p className="mt-1 text-2xl font-bold tabular-nums">{s.n}</p>
          </div>
        ))}
        <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-mute">Broken media</p>
          <p className="mt-1 text-2xl font-bold tabular-nums">{overview?.brokenMedia ?? "—"}</p>
        </div>
      </div>

      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 className="font-semibold text-ink">Revival actions</h3>
          <select className={inputClass + " w-auto"} value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
            <option value="">All statuses</option>
            {["proposed", "approved", "queued", "completed", "rejected", "failed"].map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>
        <ul className="divide-y divide-line">
          {actions.map((a) => (
            <li key={a.id} className="py-3">
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-semibold text-ink line-clamp-2">{a.title || a.slug}</p>
                  <p className="mt-0.5 text-[11px] text-mute">
                    {a.classification} · {a.label} · priority {a.priority} · shown {a.impressionsServed}
                  </p>
                  <p className="mt-1 text-xs text-mute">{a.proposal}</p>
                  {a.resultNote ? <p className="mt-1 text-xs text-teal-900">{a.resultNote}</p> : null}
                  {a.evidence?.views != null ? (
                    <p className="mt-1 text-[11px] text-mute">
                      Baseline views {a.evidence.views} · likes {a.evidence.likes ?? "n/a"} · age {a.evidence.ageDays ?? "n/a"}d
                    </p>
                  ) : null}
                </div>
                <div className="flex flex-col items-end gap-1">
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-bold uppercase text-slate-700">
                    {a.status}
                  </span>
                  {a.slug ? (
                    <Link to="/story/$slug" params={{ slug: a.slug }} className="text-[11px] font-semibold text-claret">
                      Open story
                    </Link>
                  ) : null}
                </div>
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {a.status === "proposed" ? (
                  <>
                    <button
                      type="button"
                      className={btnLine + " text-xs"}
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => transitionRevivalActionFn({ data: { actionId: a.id, status: "approved" } }),
                          "Approved for rediscovery queue.",
                        )
                      }
                    >
                      Approve rediscovery
                    </button>
                    <button
                      type="button"
                      className={btnLine + " text-xs"}
                      disabled={busy}
                      onClick={() =>
                        void run(
                          () => transitionRevivalActionFn({ data: { actionId: a.id, status: "rejected" } }),
                          "Rejected.",
                        )
                      }
                    >
                      Reject
                    </button>
                  </>
                ) : null}
                {a.status === "approved" || a.status === "queued" ? (
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    disabled={busy}
                    onClick={() =>
                      void run(
                        () =>
                          transitionRevivalActionFn({
                            data: {
                              actionId: a.id,
                              status: "completed",
                              note: "Queued items remain eligible until frequency cap; marked completed for campaign tracking.",
                            },
                          }),
                        "Updated.",
                      )
                    }
                  >
                    Mark campaign step done
                  </button>
                ) : null}
                <button
                  type="button"
                  className={btnLine + " text-xs"}
                  disabled={busy}
                  onClick={() =>
                    void (async () => {
                      setBusy(true);
                      try {
                        const r = await generateSocialCaptionsFn({ data: { actionId: a.id } });
                        setCaptions(r);
                        setMsg("Captions generated (not published).");
                        await refresh();
                      } catch (e) {
                        setMsg(e instanceof Error ? e.message : "Failed");
                      } finally {
                        setBusy(false);
                      }
                    })()
                  }
                >
                  Generate social copy
                </button>
                {socialReady?.facebookConfigured && socialReady?.facebookEnabled ? (
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    disabled={busy}
                    onClick={() =>
                      void (async () => {
                        setBusy(true);
                        try {
                          const cap = captions?.captions?.facebook || `${a.label}: ${a.title}`;
                          const r = await publishToSocialNetworkFn({
                            data: {
                              network: "facebook",
                              caption: cap,
                              linkUrl: a.slug ? `/story/${a.slug}` : undefined,
                              contentType: a.contentType,
                              contentId: a.contentId,
                            },
                          });
                          setMsg(r.published ? "Published to Facebook Page." : r.error || "Facebook publish failed");
                        } catch (e) {
                          setMsg(e instanceof Error ? e.message : "Failed");
                        } finally {
                          setBusy(false);
                        }
                      })()
                    }
                  >
                    Publish Facebook
                  </button>
                ) : null}
                {socialReady?.twitterConfigured && socialReady?.twitterEnabled ? (
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    disabled={busy}
                    onClick={() =>
                      void (async () => {
                        setBusy(true);
                        try {
                          const cap = captions?.captions?.x || `${a.label}: ${a.title}`;
                          const r = await publishToSocialNetworkFn({
                            data: {
                              network: "x",
                              caption: cap,
                              linkUrl: a.slug ? `/story/${a.slug}` : undefined,
                              contentType: a.contentType,
                              contentId: a.contentId,
                            },
                          });
                          setMsg(r.published ? "Published to X." : r.error || "X publish failed");
                        } catch (e) {
                          setMsg(e instanceof Error ? e.message : "Failed");
                        } finally {
                          setBusy(false);
                        }
                      })()
                    }
                  >
                    Publish X
                  </button>
                ) : null}
              </div>
            </li>
          ))}
          {!actions.length ? <li className="py-8 text-center text-sm text-mute">No actions yet — run a scan.</li> : null}
        </ul>
      </div>

      {captions?.captions ? (
        <div className="rounded-2xl border border-line bg-card p-4 text-sm shadow-sm">
          <h3 className="font-semibold">Copy-ready captions (not published)</h3>
          <pre className="mt-2 whitespace-pre-wrap text-xs text-mute">{JSON.stringify(captions.captions, null, 2)}</pre>
        </div>
      ) : null}

      <div className="rounded-2xl border border-line bg-card p-4 shadow-sm">
        <h3 className="mb-3 font-semibold">Media audit</h3>
        <ul className="max-h-64 divide-y divide-line overflow-auto text-sm">
          {media.slice(0, 30).map((m: any) => (
            <li key={m.id} className="flex justify-between gap-2 py-2">
              <span className="truncate text-mute">
                {m.content_type} · {String(m.content_id).slice(0, 12)} · {m.field_name}
              </span>
              <span className="shrink-0 font-semibold">{m.status}</span>
            </li>
          ))}
          {!media.length ? <li className="py-6 text-center text-mute">No audit rows — run Audit media.</li> : null}
        </ul>
      </div>
    </section>
  );
}
