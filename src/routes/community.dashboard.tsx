import { ContentMonitorPanel } from "@/components/content-monitor-panel";
/**
 * Creator dashboard — balance, monetization progress, payment methods, auto-batch opt-in.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { getHome, myCreatorDashboardFn, saveCreatorPaymentFn, followHashtagFn } from "@/lib/news/api-functions";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass } from "@/components/ui";

export const Route = createFileRoute("/community/dashboard")({
  loader: async () => {
    const home = await getHome();
    return { chrome: home.chrome };
  },
  head: () => ({
    meta: [
      { title: "Creator dashboard · Community · Ledgerline" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: CreatorDash,
});

function money(cents: number, cur = "KES") {
  return `${cur} ${(cents / 100).toLocaleString(undefined, { minimumFractionDigits: 2 })}`;
}

function CreatorDash() {
  const { chrome } = Route.useLoaderData();
  const { user } = useCurrentUserState();
  const [data, setData] = useState<any>(null);
  const [note, setNote] = useState("");
  const [busy, setBusy] = useState(false);
  const [tag, setTag] = useState("");
  const [form, setForm] = useState({
    paymentMethod: "mpesa",
    paymentDetails: "",
    paymentPhone: "",
    paymentName: "",
    autoBatchOptIn: true,
  });

  useEffect(() => {
    if (!user) return;
    void myCreatorDashboardFn()
      .then((d) => {
        setData(d);
        setForm({
          paymentMethod: d.profile.paymentMethod || "mpesa",
          paymentDetails: d.profile.paymentDetails || "",
          paymentPhone: d.profile.paymentPhone || "",
          paymentName: d.profile.paymentName || "",
          autoBatchOptIn: d.profile.autoBatchOptIn !== false,
        });
      })
      .catch((e) => setNote(String(e?.message || e)));
  }, [user]);

  async function savePay(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setNote("");
    try {
      const r = await saveCreatorPaymentFn({ data: form });
      setNote(r.message);
    } catch (err: any) {
      setNote(String(err?.message || err));
    } finally {
      setBusy(false);
    }
  }

  if (!user) {
    return (
    <>
    <div className="mx-auto max-w-4xl px-4 pt-4"><ContentMonitorPanel title="Content & engagement" /></div>

      <SiteFrame chrome={chrome}>
        <div className="mx-auto max-w-lg px-4 py-16 text-center">
          <h1 className="text-xl font-semibold">Creator dashboard</h1>
          <p className="mt-2 text-mute">Sign in to manage earnings and payment methods.</p>
          <Link to="/login" className={btnClass + " mt-4 inline-block"}>Sign in</Link>
        </div>
      </SiteFrame>
      </>
    );
  }

  const s = data?.settings;
  const p = data?.profile;
  const bal = data?.balance;
  const st = data?.stats;
  const need = Math.max(0, (s?.monetizeMinFollowers || 1000) - (p?.followers || 0));

  return (
    <SiteFrame chrome={chrome}>
      <div className="mx-auto max-w-3xl px-4 py-8">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <h1 className="font-serif text-2xl text-claret">Creator dashboard</h1>
          <Link to="/community" className={btnLine}>Back to feed</Link>
        </div>
        <p className="mt-1 text-sm text-mute">
          <Link to="/how-it-works/$key" params={{ key: "community_monetize" }} className="text-claret underline">
            How monetization works
          </Link>
        </p>
        {note ? <p className="mt-3 text-sm text-green-800">{note}</p> : null}

        {data ? (
          <>
            <div className="mt-6 grid gap-3 sm:grid-cols-3">
              <div className="rounded-xl border border-line bg-card p-4">
                <div className="text-xs text-mute">Available</div>
                <div className="text-xl font-bold">{money(bal.available, s.currency)}</div>
              </div>
              <div className="rounded-xl border border-line bg-card p-4">
                <div className="text-xs text-mute">Pending</div>
                <div className="text-xl font-bold">{money(bal.pending, s.currency)}</div>
              </div>
              <div className="rounded-xl border border-line bg-card p-4">
                <div className="text-xs text-mute">Paid out</div>
                <div className="text-xl font-bold">{money(bal.paid, s.currency)}</div>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-card p-4">
              <h2 className="font-semibold">Monetization</h2>
              <p className="mt-1 text-sm">
                {p.monetized ? (
                  <span className="font-medium text-green-800">Monetized account</span>
                ) : (
                  <>Need <strong>{need}</strong> more followers (threshold: {s.monetizeMinFollowers})</>
                )}
              </p>
              <p className="mt-1 text-sm text-mute">
                Followers: {p.followers} · Engagement pays every {s.engagementUnit.toLocaleString()} interactions
                ({money(s.rateEngagementUnitCents, s.currency)} per unit when monetized)
              </p>
              <p className="mt-2 text-xs text-mute">
                {s.userWithdrawEnabled
                  ? "Self-withdrawal is enabled by LedgerlinePress."
                  : "Self-withdrawal is disabled. "}
                {s.autoBatchEnabled
                  ? `Auto-batch runs around day ${s.autoBatchDay} each month for accounts that meet the minimum (${money(s.minWithdrawCents, s.currency)}) and have payment details.`
                  : "Auto-batch is currently off."}
              </p>
            </div>

            <div className="mt-4 rounded-xl border border-line bg-card p-4">
              <h2 className="font-semibold">Your posts</h2>
              <p className="mt-1 text-sm text-mute">
                {st.posts} posts · {st.views} views · {st.likes} likes · {st.comments} comments · {st.shares} shares
              </p>
            </div>

            <form onSubmit={savePay} className="mt-6 space-y-3 rounded-xl border border-line bg-card p-4">
              <h2 className="font-semibold">Payment methods</h2>
              <p className="text-xs text-mute">
                LedgerlinePress controls whether you can withdraw yourself. With auto-batch, the system can transfer earnings to these details monthly when you meet the minimum.
              </p>
              <select
                className={inputClass}
                value={form.paymentMethod}
                onChange={(e) => setForm((f) => ({ ...f, paymentMethod: e.target.value }))}
              >
                <option value="mpesa">M-Pesa</option>
                <option value="bank">Bank transfer</option>
                <option value="paypal">PayPal</option>
                <option value="usdt">USDT</option>
                <option value="other">Other</option>
              </select>
              <input
                className={inputClass}
                placeholder="Account name"
                value={form.paymentName}
                onChange={(e) => setForm((f) => ({ ...f, paymentName: e.target.value }))}
              />
              <input
                className={inputClass}
                placeholder="Phone (M-Pesa) or account number"
                value={form.paymentPhone}
                onChange={(e) => setForm((f) => ({ ...f, paymentPhone: e.target.value }))}
              />
              <input
                className={inputClass}
                placeholder="Extra details (bank name, PayPal email…)"
                value={form.paymentDetails}
                onChange={(e) => setForm((f) => ({ ...f, paymentDetails: e.target.value }))}
              />
              <label className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={form.autoBatchOptIn}
                  onChange={(e) => setForm((f) => ({ ...f, autoBatchOptIn: e.target.checked }))}
                />
                Include me in automatic monthly payout batch
              </label>
              <button type="submit" className={btnClass} disabled={busy}>
                {busy ? "Saving…" : "Save payment details"}
              </button>
            </form>

            <div className="mt-6 rounded-xl border border-line bg-card p-4">
              <h2 className="font-semibold">Follow hashtags</h2>
              <p className="text-xs text-mute">Open feed: follow #topics so friends can encourage each other to engage.</p>
              <form
                className="mt-2 flex gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void followHashtagFn({ data: { tag } })
                    .then(() => {
                      setNote(`Following #${tag.replace(/^#/, "")}`);
                      setTag("");
                      return myCreatorDashboardFn().then(setData);
                    })
                    .catch((err) => setNote(String(err?.message || err)));
                }}
              >
                <input className={inputClass + " flex-1"} placeholder="#topic" value={tag} onChange={(e) => setTag(e.target.value)} />
                <button type="submit" className={btnClass}>Follow</button>
              </form>
              {data.followedTags?.length ? (
                <p className="mt-2 text-sm text-mute">
                  Following: {data.followedTags.map((x: string) => `#${x}`).join(" · ")}
                </p>
              ) : null}
            </div>
          </>
        ) : (
          <p className="mt-8 text-mute">Loading…</p>
        )}
      </div>
    </SiteFrame>
  );
}
