/**
 * Desk panel — full Entertainment management:
 * settings, competitions, moderate content, creators, earnings.
 */
import { useEffect, useMemo, useState } from "react";
import {
  adminListEntertainmentPostsFn,
  adminModerateEntertainmentPostFn,
  adminCreateEntertainmentCompetitionFn,
  adminSaveEntertainmentSettingsFn,
  adminListEntertainmentCreatorsFn,
  adminListEntertainmentEarningsFn,
  adminSetEntertainmentCreatorStatusFn,
  adminCreditEntertainmentEarningsFn,
  entertainmentSettingsFn,
  listEntertainmentCompetitionsFn,
} from "@/lib/news/api-functions";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";

type Tab = "posts" | "creators" | "earnings" | "competitions" | "settings";

export function EntertainmentAdminPanel() {
  const [tab, setTab] = useState<Tab>("posts");
  const [posts, setPosts] = useState<any[]>([]);
  const [creators, setCreators] = useState<any[]>([]);
  const [earnings, setEarnings] = useState<any[]>([]);
  const [comps, setComps] = useState<any[]>([]);
  const [settings, setSettings] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [title, setTitle] = useState("");
  const [rules, setRules] = useState("");
  const [prize, setPrize] = useState("");
  const [busy, setBusy] = useState(false);
  const [statusFilter, setStatusFilter] = useState<"all" | "pending" | "published" | "rejected" | "suspended">("all");
  const [creditUser, setCreditUser] = useState("");
  const [creditAmount, setCreditAmount] = useState("");
  const [creditNote, setCreditNote] = useState("");

  async function refresh() {
    try {
      const [p, c, s, cr, earn] = await Promise.all([
        adminListEntertainmentPostsFn().catch(() => []),
        listEntertainmentCompetitionsFn().catch(() => []),
        entertainmentSettingsFn().catch(() => null),
        adminListEntertainmentCreatorsFn().catch(() => []),
        adminListEntertainmentEarningsFn().catch(() => ({ creators: [] })),
      ]);
      setPosts(Array.isArray(p) ? p : []);
      setComps(Array.isArray(c) ? c : []);
      setSettings(s);
      setCreators(Array.isArray(cr) ? cr : []);
      setEarnings(Array.isArray((earn as any)?.creators) ? (earn as any).creators : []);
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Load failed");
    }
  }

  useEffect(() => {
    void refresh();
  }, []);

  const filteredPosts = useMemo(() => {
    if (statusFilter === "all") return posts;
    return posts.filter((p) => String(p.status || "").toLowerCase() === statusFilter);
  }, [posts, statusFilter]);

  const pendingCount = posts.filter((p) =>
    ["pending", "review"].includes(String(p.status || "").toLowerCase()),
  ).length;

  const tabs: { id: Tab; label: string }[] = [
    { id: "posts", label: `Content${pendingCount ? ` (${pendingCount})` : ""}` },
    { id: "creators", label: "Creators" },
    { id: "earnings", label: "Earnings" },
    { id: "competitions", label: "Competitions" },
    { id: "settings", label: "Settings" },
  ];

  return (
    <section className="space-y-6">
      <div>
        <h2 className="font-serif text-2xl text-ink">Entertainment</h2>
        <p className="text-sm text-mute">
          Manage memes, jokes and clips — approve content, creators, earnings and competitions. Public feed:
          {" "}
          <a className="text-fuchsia-700 underline" href="/entertainment">
            /entertainment
          </a>
        </p>
        {msg ? <p className="mt-2 text-sm text-teal-800">{msg}</p> : null}
      </div>

      <div className="flex flex-wrap gap-2 border-b border-line pb-2">
        {tabs.map((t) => (
          <button
            key={t.id}
            type="button"
            className={
              "rounded-full px-3 py-1.5 text-xs font-semibold " +
              (tab === t.id ? "bg-fuchsia-700 text-white" : "border border-line text-ink hover:border-fuchsia-500")
            }
            onClick={() => setTab(t.id)}
          >
            {t.label}
          </button>
        ))}
        <button type="button" className={btnLine + " ml-auto text-xs"} onClick={() => void refresh()}>
          Refresh
        </button>
      </div>

      {tab === "posts" ? (
        <div className="rounded-2xl border border-line bg-card p-4">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-semibold">Moderate posts</h3>
            <div className="flex flex-wrap gap-1">
              {(["all", "pending", "published", "rejected", "suspended"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  className={
                    "rounded-full px-2.5 py-1 text-[11px] font-semibold " +
                    (statusFilter === s ? "bg-slate-900 text-white" : "border border-line text-mute")
                  }
                  onClick={() => setStatusFilter(s)}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
          <ul className="mt-3 divide-y divide-line text-sm">
            {filteredPosts.map((p) => (
              <li key={p.id} className="flex flex-wrap items-start justify-between gap-2 py-3">
                <div className="min-w-0 flex-1">
                  <p>
                    <strong>{p.title || "Untitled"}</strong>
                    <span className="text-mute">
                      {" "}
                      · {p.status} · {p.category} · {p.authorName}
                    </span>
                  </p>
                  {p.caption ? <p className="mt-0.5 line-clamp-2 text-xs text-mute">{p.caption}</p> : null}
                  <p className="mt-1 text-[11px] text-mute">
                    👁 {p.views || 0} · ♥ {p.likes || 0} · 💬 {p.commentsCount || 0}
                    {p.mediaUrl ? (
                      <>
                        {" "}
                        ·{" "}
                        <a href={p.mediaUrl} target="_blank" rel="noreferrer" className="text-fuchsia-700 underline">
                          media
                        </a>
                      </>
                    ) : null}
                  </p>
                </div>
                <span className="flex flex-wrap gap-1">
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() =>
                      void adminModerateEntertainmentPostFn({ data: { id: p.id, status: "published" } })
                        .then(() => {
                          setMsg("Published.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() =>
                      void adminModerateEntertainmentPostFn({
                        data: { id: p.id, status: "published", featured: true },
                      })
                        .then(() => {
                          setMsg("Featured.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Feature
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs text-amber-800"}
                    onClick={() =>
                      void adminModerateEntertainmentPostFn({ data: { id: p.id, status: "rejected" } })
                        .then(() => {
                          setMsg("Rejected — creator can revise or post again.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Reject
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs text-red-800"}
                    onClick={() =>
                      void adminModerateEntertainmentPostFn({ data: { id: p.id, status: "suspended" } })
                        .then(() => {
                          setMsg("Post suspended — removed from public feed.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Suspend
                  </button>
                </span>
              </li>
            ))}
            {!filteredPosts.length ? (
              <li className="py-8 text-center text-sm text-mute">
                No posts in this filter. Creators upload at /entertainment/create — pending items need Approve.
              </li>
            ) : null}
          </ul>
        </div>
      ) : null}

      {tab === "creators" ? (
        <div className="rounded-2xl border border-line bg-card p-4">
          <h3 className="font-semibold">Creators</h3>
          <p className="text-xs text-mute">Users who have submitted entertainment content.</p>
          <ul className="mt-3 divide-y divide-line text-sm">
            {creators.map((c) => (
              <li key={c.userId} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <div>
                  <p className="font-semibold text-ink">
                    {c.displayName}
                    {c.handle ? <span className="font-normal text-mute"> @{c.handle}</span> : null}
                  </p>
                  <p className="text-[11px] text-mute">
                    {c.posts} posts · {c.published} live · {c.pending} pending · {c.rejected} rejected ·{" "}
                    {c.views} views · {c.likes} likes
                  </p>
                </div>
                <span className="flex gap-1">
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() => {
                      setTab("earnings");
                      setCreditUser(c.userId);
                    }}
                  >
                    Credit
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs text-amber-800"}
                    onClick={() =>
                      void adminSetEntertainmentCreatorStatusFn({
                        data: { userId: c.userId, action: "suspend" },
                      })
                        .then(() => {
                          setMsg("Creator content suspended from public feed.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Suspend
                  </button>
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() =>
                      void adminSetEntertainmentCreatorStatusFn({
                        data: { userId: c.userId, action: "restore" },
                      })
                        .then(() => {
                          setMsg("Creator content restored.");
                          return refresh();
                        })
                        .catch((e) => setMsg(e instanceof Error ? e.message : "Failed"))
                    }
                  >
                    Restore
                  </button>
                </span>
              </li>
            ))}
            {!creators.length ? (
              <li className="py-8 text-center text-sm text-mute">No creators yet.</li>
            ) : null}
          </ul>
        </div>
      ) : null}

      {tab === "earnings" ? (
        <div className="space-y-4">
          <div className="rounded-2xl border border-line bg-card p-4">
            <h3 className="font-semibold">Manual credit</h3>
            <p className="text-xs text-mute">Credit a creator wallet for approved entertainment performance.</p>
            <div className="mt-3 grid gap-2 sm:grid-cols-3">
              <Field label="User id">
                <input className={inputClass} value={creditUser} onChange={(e) => setCreditUser(e.target.value)} placeholder="user id" />
              </Field>
              <Field label="Amount (cents)">
                <input
                  className={inputClass}
                  type="number"
                  value={creditAmount}
                  onChange={(e) => setCreditAmount(e.target.value)}
                  placeholder="e.g. 50000 = KES 500"
                />
              </Field>
              <Field label="Note">
                <input className={inputClass} value={creditNote} onChange={(e) => setCreditNote(e.target.value)} placeholder="Optional note" />
              </Field>
            </div>
            <button
              type="button"
              className={btnClass + " mt-3"}
              disabled={busy}
              onClick={() => {
                setBusy(true);
                void adminCreditEntertainmentEarningsFn({
                  data: {
                    userId: creditUser.trim(),
                    amountCents: Number(creditAmount) || 0,
                    note: creditNote,
                  },
                })
                  .then(() => {
                    setMsg("Earnings credited.");
                    setCreditAmount("");
                    setCreditNote("");
                    return refresh();
                  })
                  .catch((e) => setMsg(e instanceof Error ? e.message : "Credit failed"))
                  .finally(() => setBusy(false));
              }}
            >
              Credit earnings
            </button>
          </div>
          <div className="rounded-2xl border border-line bg-card p-4">
            <h3 className="font-semibold">Creator earnings</h3>
            <ul className="mt-3 divide-y divide-line text-sm">
              {earnings.map((c) => (
                <li key={c.userId} className="flex flex-wrap items-center justify-between gap-2 py-2">
                  <div>
                    <p className="font-semibold">{c.displayName}</p>
                    <p className="text-[11px] text-mute">
                      Available {(c.earningsAvailableCents || 0) / 100} · Pending{" "}
                      {(c.earningsPendingCents || 0) / 100} · Paid {(c.earningsPaidCents || 0) / 100}
                    </p>
                  </div>
                  <button
                    type="button"
                    className={btnLine + " text-xs"}
                    onClick={() => setCreditUser(c.userId)}
                  >
                    Select
                  </button>
                </li>
              ))}
              {!earnings.length ? (
                <li className="py-6 text-center text-sm text-mute">No creator earnings data yet.</li>
              ) : null}
            </ul>
          </div>
        </div>
      ) : null}

      {tab === "competitions" ? (
        <div className="rounded-2xl border border-line bg-card p-4">
          <h3 className="font-semibold">Create competition</h3>
          <div className="mt-3 space-y-2">
            <input className={inputClass} placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} />
            <textarea className={areaClass} rows={3} placeholder="Rules" value={rules} onChange={(e) => setRules(e.target.value)} />
            <input
              className={inputClass}
              placeholder="Prize note (admin-defined)"
              value={prize}
              onChange={(e) => setPrize(e.target.value)}
            />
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
                {c.prizeNote ? <span className="text-mute"> · {c.prizeNote}</span> : null}
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {tab === "settings" ? (
        <div className="rounded-2xl border border-line bg-card p-4 space-y-3">
          <h3 className="font-semibold">Platform settings</h3>
          {settings ? (
            <div className="grid gap-3 sm:grid-cols-2">
              <Field label="Page title">
                <input className={inputClass} defaultValue={settings.pageTitle} id="ent-title" />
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
                <input
                  className={inputClass}
                  type="number"
                  defaultValue={settings.creatorCommissionBps}
                  id="ent-bps"
                />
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
                          featuredPriceCents: Number(
                            (document.getElementById("ent-feat") as HTMLInputElement)?.value || 0,
                          ),
                          boostPriceCents: Number(
                            (document.getElementById("ent-boost") as HTMLInputElement)?.value || 0,
                          ),
                          creatorCommissionBps: Number(
                            (document.getElementById("ent-bps") as HTMLInputElement)?.value || 7000,
                          ),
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
      ) : null}
    </section>
  );
}
