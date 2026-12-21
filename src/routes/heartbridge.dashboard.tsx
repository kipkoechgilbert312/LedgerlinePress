/**
 * HeartBridge member dashboard — profile, posts, paid access, earnings, withdrawals.
 * Stats from real DB only; no fabricated balances.
 */
import { useEffect, useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { SiteFrame } from "@/components/site-frame";
import { HeartBridgeStudioShell, type HeartTab } from "@/components/heartbridge-studio-shell";
import { DashboardShell, DashCard, DashStat } from "@/components/dashboard-shell";
import { SessionLoading } from "@/lib/auth/gates";
import { useCurrentUserState } from "@/lib/auth/use-current-user";
import { btnClass, btnLine, inputClass, areaClass, Field } from "@/components/ui";
import { DashboardLockBanner } from "@/components/dashboard-lock-banner";

export const Route = createFileRoute("/heartbridge/dashboard")({
  head: () => ({
    meta: [
      { title: "HeartBridge dashboard · LedgerlinePress" },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: HeartBridgeDashboardPage,
});

function HeartBridgeDashboardPage() {
  const { user, isPending } = useCurrentUserState();
  if (isPending) return <SessionLoading label="Opening HeartBridge dashboard…" />;
  if (!user) {
    return (
      <SiteFrame>
        <div className="mx-auto max-w-md px-4 py-16 text-center">
          <h1 className="font-serif text-2xl text-ink">Sign in to HeartBridge</h1>
          <p className="mt-2 text-sm text-mute">Manage your profile, introductions and earnings.</p>
          <a href="/login/heartbridge?redirect=/heartbridge/dashboard" className={btnClass + " mt-6 inline-block bg-claret text-white"}>
            Sign in
          </a>
          <p className="mt-4 text-xs text-mute">
            New?{" "}
            <a href="/register/heartbridge" className="font-semibold text-claret underline">
              Create a HeartBridge account
            </a>
          </p>
        </div>
      </SiteFrame>
    );
  }
  return <HeartBridgeDashboard />;
}

type Tab = HeartTab;

function money(cents: number, currency = "KES") {
  return `${(Number(cents) / 100).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })} ${currency}`;
}

function HeartBridgeDashboard() {
  const [tab, setTab] = useState<Tab>("home");
  const [data, setData] = useState<any>(null);
  const [settings, setSettings] = useState<any>(null);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  const [form, setForm] = useState({
    displayName: "",
    bio: "",
    lookingFor: "",
    education: "",
    occupation: "",
    town: "",
    country: "Kenya",
    phonePrivate: "",
    sharePhone: false,
    sharePhotos: false,
    profilePublic: false,
    avatarUrl: "",
  });

  async function load() {
    try {
      const m = await import("@/lib/news/api-functions");
      const d = await (m as any).myHeartBridgeDashboardFn?.() ?? await (m as any).heartBridgeMyDashboardFn?.();
      if (d) {
        setData(d);
        const p = d.profile || {};
        const raw = d.raw || {};
        setForm((f) => ({
          ...f,
          displayName: p.displayName || p.display_name || "",
          bio: raw.bio || p.bio || "",
          lookingFor: raw.lookingFor || "",
          education: p.education || "",
          occupation: p.occupation || "",
          town: p.town || p.city || "",
          country: p.country || "Kenya",
          phonePrivate: raw.phonePrivate || "",
          sharePhone: !!raw.sharePhone,
          sharePhotos: !!raw.sharePhotos,
          profilePublic: !!raw.profilePublic,
          avatarUrl: p.avatarUrl || p.avatar_url || "",
        }));
      }
      try {
        const s = await (m as any).heartBridgeSettingsFn?.();
        setSettings(s && typeof s === "object" ? s : null);
      } catch {
        setSettings(null);
      }
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not load dashboard");
    }
  }

  useEffect(() => {
    void load();
  }, []);

  const earningsAvailable = Number(data?.earningsAvailableCents || data?.earnings?.availableCents || 0);
  const unlocksCount = Number(data?.unlocksCount || data?.payments?.filter?.((p: any) => p.status === "paid")?.length || 0);
  const postsCount = Array.isArray(data?.stories) ? data.stories.length : 0;
  const followersCount = Array.isArray(data?.followers) ? data.followers.length : Number(data?.followersCount || 0);
  const payments = Array.isArray(data?.payments) ? data.payments : [];

  async function saveProfile() {
    setBusy(true);
    setMsg("");
    try {
      const m = await import("@/lib/news/api-functions");
      const fn = (m as any).saveHeartBridgeProfileFn || (m as any).heartBridgeSaveProfileFn;
      if (!fn) throw new Error("Profile save is not available.");
      await fn({
        data: {
          displayName: form.displayName,
          bio: form.bio,
          lookingFor: form.lookingFor,
          education: form.education,
          occupation: form.occupation,
          town: form.town,
          country: form.country,
          phonePrivate: form.phonePrivate,
          sharePhone: form.sharePhone,
          sharePhotos: form.sharePhotos,
          profilePublic: form.profilePublic,
          avatarUrl: form.avatarUrl,
        },
      });
      setMsg("Profile saved. Private fields stay locked until a verified unlock.");
      await load();
    } catch (e) {
      setMsg(e instanceof Error ? e.message : "Could not save profile");
    } finally {
      setBusy(false);
    }
  }

  if (!data && !msg) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <h1 className="font-serif text-3xl text-ink">HeartBridge Member Dashboard</h1>
        <p className="mt-2 text-sm text-mute">Loading your workspace…</p>
        <div className="mt-6 grid grid-cols-2 gap-3">
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
          <div className="h-24 animate-pulse rounded-2xl bg-slate-100" />
        </div>
      </div>
    );
  }

  const menu = [
    { id: "profile" as Tab, label: "My profile", hint: "Personal information and introduction" },
    { id: "photos" as Tab, label: "My photographs", hint: "Manage public and private photos" },
    { id: "posts" as Tab, label: "My posts", hint: "Create and manage introductions" },
    { id: "paid" as Tab, label: "Paid access", hint: "Manage unlockable information and prices" },
    { id: "earnings" as Tab, label: "My earnings", hint: "Track commissions and transactions" },
    { id: "withdraw" as Tab, label: "Withdrawals", hint: "Manage payout details and requests" },
    { id: "privacy" as Tab, label: "Privacy and settings", hint: "Control visibility and permissions" },
  ];

  function onShellTab(id: HeartTab) {
    if (id === "guidelines") {
      window.location.href = "/heartbridge";
      return;
    }
    setTab(id);
  }

  return (
    <HeartBridgeStudioShell
      active={tab}
      onTab={onShellTab}
      welcomeName={form.displayName || data?.profile?.displayName || data?.displayName || "Member"}
      verified={Boolean(data?.verified || data?.profile?.verified)}
      statusLabel={data?.status || "Member"}
    >
      {msg ? (
        <p className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-2 text-sm text-amber-950">{msg}</p>
      ) : null}

      {tab === "home" ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="text-2xl font-semibold text-slate-900">KES {earningsAvailable ? (earningsAvailable / 100).toFixed(0) : "—"}</p>
              <p className="mt-1 text-xs text-slate-500">Available earnings</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="text-2xl font-semibold text-slate-900">{unlocksCount || "—"}</p>
              <p className="mt-1 text-xs text-slate-500">Profile unlocks</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="text-2xl font-semibold text-slate-900">{postsCount || "—"}</p>
              <p className="mt-1 text-xs text-slate-500">My posts</p>
            </div>
            <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-100">
              <p className="text-2xl font-semibold text-slate-900">{followersCount || "—"}</p>
              <p className="mt-1 text-xs text-slate-500">My followers</p>
            </div>
          </div>

          <div>
            <h2 className="font-serif text-xl text-ink">Manage your presence</h2>
            <ul className="mt-3 divide-y divide-slate-100 overflow-hidden rounded-2xl border border-slate-200 bg-white">
              {menu.map((item) => (
                <li key={item.id}>
                  <button
                    type="button"
                    className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left hover:bg-slate-50"
                    onClick={() => setTab(item.id)}
                  >
                    <span>
                      <span className="block text-sm font-semibold text-slate-900">{item.label}</span>
                      <span className="block text-xs text-slate-500">{item.hint}</span>
                    </span>
                    <span className="text-slate-400">›</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {settings ? (
            <p className="text-xs text-slate-500">
              Admin unlock prices (KES): photos {(settings.photoUnlockCents || 0) / 100} · phone{" "}
              {(settings.phoneUnlockCents || settings.unlockCents || 0) / 100} · profile{" "}
              {(settings.profileUnlockCents || 0) / 100}. Member commission{" "}
              {((settings.memberCommissionBps || 0) / 100).toFixed(0)}%.
            </p>
          ) : null}
        </div>
      ) : null}

      {tab === "profile" || tab === "privacy" || tab === "photos" || tab === "paid" ? (
        <DashCard
          title={tab === "photos" ? "Photographs" : tab === "paid" ? "Paid access" : tab === "privacy" ? "Privacy" : "My profile"}
          description="Private phone and private photos are never returned by public APIs until a verified unlock and your consent flags allow it."
        >
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Display name">
              <input className={inputClass} value={form.displayName} onChange={(e) => setForm({ ...form, displayName: e.target.value })} />
            </Field>
            <Field label="Avatar URL (public)">
              <input className={inputClass} value={form.avatarUrl} onChange={(e) => setForm({ ...form, avatarUrl: e.target.value })} />
            </Field>
            <Field label="Town">
              <input className={inputClass} value={form.town} onChange={(e) => setForm({ ...form, town: e.target.value })} />
            </Field>
            <Field label="Occupation">
              <input className={inputClass} value={form.occupation} onChange={(e) => setForm({ ...form, occupation: e.target.value })} />
            </Field>
            <Field label="Education">
              <input className={inputClass} value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })} />
            </Field>
            <Field label="Private phone (locked until unlock + consent)">
              <input className={inputClass} value={form.phonePrivate} onChange={(e) => setForm({ ...form, phonePrivate: e.target.value })} />
            </Field>
          </div>
          <Field label="Introduction">
            <textarea className={areaClass} rows={4} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} />
          </Field>
          <Field label="What I am looking for">
            <textarea className={areaClass} rows={3} value={form.lookingFor} onChange={(e) => setForm({ ...form, lookingFor: e.target.value })} />
          </Field>
          <div className="space-y-2 text-sm">
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.profilePublic} onChange={(e) => setForm({ ...form, profilePublic: e.target.checked })} />
              Show my profile in Find a Partner (requires verification where enabled)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.sharePhone} onChange={(e) => setForm({ ...form, sharePhone: e.target.checked })} />
              Allow telephone unlock after verified payment (admin price)
            </label>
            <label className="flex items-center gap-2">
              <input type="checkbox" checked={form.sharePhotos} onChange={(e) => setForm({ ...form, sharePhotos: e.target.checked })} />
              Allow private photo unlock after verified payment (admin price)
            </label>
          </div>
          <button type="button" className={btnClass + " mt-4 bg-claret text-white"} disabled={busy} onClick={() => void saveProfile()}>
            {busy ? "Saving…" : "Save profile"}
          </button>
        </DashCard>
      ) : null}

      {tab === "posts" ? (
        <DashCard title="My posts" description="Advice stories and introductions you submitted.">
          <Link to="/heartbridge/new" className={btnClass + " mb-4 inline-block bg-claret text-white"}>
            New introduction or story
          </Link>
          {!postsCount ? (
            <p className="text-sm text-mute">No posts yet.</p>
          ) : (
            <ul className="divide-y divide-line text-sm">
              {(data.stories || []).map((s: any) => (
                <li key={s.id} className="flex flex-wrap justify-between gap-2 py-2">
                  <span className="font-medium">{s.title}</span>
                  <span className="text-xs uppercase text-mute">{s.status}</span>
                </li>
              ))}
            </ul>
          )}
        </DashCard>
      ) : null}

      {tab === "earnings" || tab === "withdraw" || tab === "payments" ? (
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            <DashStat label="Available" value={money(earningsAvailable)} />
            <DashStat label="Unlocks (paid)" value={unlocksCount} />
            <DashStat label="Min withdraw" value={money(Number(settings?.minWithdrawCents || 0))} />
          </div>
          <DashCard title="Commission history" description="Only verified paid unlocks create earnings. Pending STK does not credit.">
            {payments.length === 0 ? (
              <p className="text-sm text-mute">No unlock payments yet.</p>
            ) : (
              <ul className="divide-y divide-line text-sm">
                {payments.map((p: any) => (
                  <li key={p.id} className="flex justify-between gap-2 py-2">
                    <span>
                      {money(p.amountCents)} · {p.method || "pay"} · {p.status}
                    </span>
                    <span className="text-xs text-mute">{String(p.createdAt || "").slice(0, 10)}</span>
                  </li>
                ))}
              </ul>
            )}
          </DashCard>
          <p className="text-xs text-mute">
            Withdrawals are processed by the desk after you request payout from available earnings. Never marked paid until
            the actual transfer is confirmed.
          </p>
        </div>
      ) : null}
    </HeartBridgeStudioShell>
  );
}
